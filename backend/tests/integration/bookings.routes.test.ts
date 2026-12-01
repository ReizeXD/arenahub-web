import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createAuthModule } from '../../src/modules/auth/auth.module';
import { BcryptPasswordHasher } from '../../src/modules/auth/infrastructure/BcryptPasswordHasher';
import { JwtTokenService } from '../../src/modules/auth/infrastructure/JwtTokenService';
import { createBookingsModule } from '../../src/modules/bookings/bookings.module';
import { Booking } from '../../src/modules/bookings/domain/Booking';
import { createCourtsModule } from '../../src/modules/courts/courts.module';
import { Court } from '../../src/modules/courts/domain/Court';
import { InMemoryBookingRepository } from '../support/InMemoryBookingRepository';
import { InMemoryCourtRepository } from '../support/InMemoryCourtRepository';
import { InMemoryUserRepository } from '../support/InMemoryUserRepository';

const NOW = new Date('2026-11-28T12:00:00-03:00');

const FIXTURE_COURTS: Court[] = [
  {
    id: 'jatiuca',
    ownerId: '11111111-1111-4111-8111-111111111111',
    name: 'Arena Jatiúca',
    sport: 'SOCIETY',
    address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
    pricePerHourInCents: 12000,
    imageUrl: 'https://example.com/jatiuca.jpg',
    openingHour: 8,
    closingHour: 22,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

function createTestApp(initialBookings: Booking[] = []) {
  const userRepository = new InMemoryUserRepository();
  const tokenService = new JwtTokenService('integration-bookings-secret', '1h');
  const { authRouter, authMiddleware } = createAuthModule({
    userRepository,
    passwordHasher: new BcryptPasswordHasher(4),
    tokenService,
  });

  const courtRepository = new InMemoryCourtRepository(FIXTURE_COURTS);
  const bookingRepository = new InMemoryBookingRepository({
    courtReader: courtRepository,
    initialBookings,
  });

  const { courtsRouter } = createCourtsModule({
    courtRepository,
    bookedSlotReader: bookingRepository,
    clock: () => NOW,
  });

  const { bookingsRouter } = createBookingsModule({
    bookingRepository,
    courtReader: courtRepository,
    authMiddleware,
    clock: () => NOW,
  });

  return { app: createApp({ authRouter, courtsRouter, bookingsRouter }), bookingRepository };
}

async function registerUser(
  app: ReturnType<typeof createApp>,
  email: string,
  fullName = 'Atleta Teste',
): Promise<{ token: string; userId: string }> {
  const response = await request(app).post('/auth/register').send({
    fullName,
    email,
    password: 'Password1',
  });

  return {
    token: response.body.token as string,
    userId: response.body.user.id as string,
  };
}

describe('Bookings HTTP endpoints (HU-03 e HU-04)', () => {
  it('POST /bookings requires valid JWT (401) and validates request body (400)', async () => {
    const { app } = createTestApp();

    const unauthenticated = await request(app).post('/bookings').send({
      courtId: 'jatiuca',
      start: '2026-11-28T19:00:00-03:00',
    });
    expect(unauthenticated.status).toBe(401);
    expect(unauthenticated.body.error.code).toBe('UNAUTHORIZED');

    const { token } = await registerUser(app, 'atleta1@exemplo.com');

    const invalidBody = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ courtId: '', start: 'data-invalida' });
    expect(invalidBody.status).toBe(400);
    expect(invalidBody.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /bookings enforces 404 COURT_NOT_FOUND, 422 SLOT_IN_THE_PAST and 422 OUTSIDE_OPERATING_HOURS', async () => {
    const { app } = createTestApp();
    const { token } = await registerUser(app, 'atleta@exemplo.com');

    const missingCourt = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ courtId: 'nao-existe', start: '2026-11-28T19:00:00-03:00' });
    expect(missingCourt.status).toBe(404);
    expect(missingCourt.body).toEqual({
      error: { code: 'COURT_NOT_FOUND', message: 'Quadra não encontrada.' },
    });

    const pastSlot = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ courtId: 'jatiuca', start: '2026-11-28T10:00:00-03:00' });
    expect(pastSlot.status).toBe(422);
    expect(pastSlot.body).toEqual({
      error: { code: 'SLOT_IN_THE_PAST', message: 'Escolha um horário que ainda não passou.' },
    });

    const outsideHours = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ courtId: 'jatiuca', start: '2026-11-28T22:00:00-03:00' });
    expect(outsideHours.status).toBe(422);
    expect(outsideHours.body).toEqual({
      error: { code: 'OUTSIDE_OPERATING_HOURS', message: 'A quadra não abre neste horário.' },
    });

    const fractionalHour = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ courtId: 'jatiuca', start: '2026-11-28T19:30:00-03:00' });
    expect(fractionalHour.status).toBe(422);
    expect(fractionalHour.body.error.code).toBe('OUTSIDE_OPERATING_HOURS');
  });

  it('POST /bookings creates booking (201), updates availability and rejects double booking (409)', async () => {
    const { app } = createTestApp();
    const firstUser = await registerUser(app, 'atleta1@exemplo.com');
    const secondUser = await registerUser(app, 'atleta2@exemplo.com');

    const created = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${firstUser.token}`)
      .send({ courtId: 'jatiuca', start: '2026-11-28T19:00:00-03:00' });

    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      booking: {
        id: expect.any(String),
        courtId: 'jatiuca',
        userId: firstUser.userId,
        start: '2026-11-28T22:00:00.000Z',
        end: '2026-11-28T23:00:00.000Z',
        durationMinutes: 60,
      },
    });

    const availability = await request(app).get('/courts/jatiuca/availability?date=2026-11-28');
    const slot19 = availability.body.slots.find((s: { label: string }) => s.label === '19:00');
    expect(slot19.isAvailable).toBe(false);

    const conflict = await request(app)
      .post('/bookings')
      .set('Authorization', `Bearer ${secondUser.token}`)
      .send({ courtId: 'jatiuca', start: '2026-11-28T22:00:00.000Z' });

    expect(conflict.status).toBe(409);
    expect(conflict.body).toEqual({
      error: { code: 'SLOT_UNAVAILABLE', message: 'Este horário já foi reservado.' },
    });
  });

  it('GET /bookings/me requires JWT (401) and lists authenticated user bookings with court and isPast', async () => {
    const { app, bookingRepository } = createTestApp();

    const unauthenticated = await request(app).get('/bookings/me');
    expect(unauthenticated.status).toBe(401);

    const user1 = await registerUser(app, 'atleta1@exemplo.com');
    const user2 = await registerUser(app, 'atleta2@exemplo.com');

    await bookingRepository.create({
      courtId: 'jatiuca',
      userId: user1.userId,
      start: new Date('2026-11-27T18:00:00-03:00'),
      durationMinutes: 60,
    });
    await bookingRepository.create({
      courtId: 'jatiuca',
      userId: user1.userId,
      start: new Date('2026-11-29T19:00:00-03:00'),
      durationMinutes: 60,
    });
    await bookingRepository.create({
      courtId: 'jatiuca',
      userId: user2.userId,
      start: new Date('2026-11-29T20:00:00-03:00'),
      durationMinutes: 60,
    });

    const myBookings = await request(app)
      .get('/bookings/me')
      .set('Authorization', `Bearer ${user1.token}`);

    expect(myBookings.status).toBe(200);
    expect(myBookings.body.bookings).toHaveLength(2);
    expect(myBookings.body.bookings[0]).toEqual({
      id: expect.any(String),
      courtId: 'jatiuca',
      userId: user1.userId,
      start: '2026-11-29T22:00:00.000Z',
      end: '2026-11-29T23:00:00.000Z',
      durationMinutes: 60,
      isPast: false,
      court: {
        id: 'jatiuca',
        name: 'Arena Jatiúca',
        sport: 'SOCIETY',
        address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
        pricePerHourInCents: 12000,
        imageUrl: 'https://example.com/jatiuca.jpg',
      },
    });
    expect(myBookings.body.bookings[1].isPast).toBe(true);
  });
});
