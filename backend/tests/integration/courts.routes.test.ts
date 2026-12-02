import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createAuthModule } from '../../src/modules/auth/auth.module';
import { BcryptPasswordHasher } from '../../src/modules/auth/infrastructure/BcryptPasswordHasher';
import { JwtTokenService } from '../../src/modules/auth/infrastructure/JwtTokenService';
import { createCourtsModule } from '../../src/modules/courts/courts.module';
import { Court } from '../../src/modules/courts/domain/Court';
import { InMemoryCourtBookedSlotReader } from '../support/InMemoryCourtBookedSlotReader';
import { InMemoryCourtRepository } from '../support/InMemoryCourtRepository';
import { InMemoryUserRepository } from '../support/InMemoryUserRepository';

const CREATED_AT = new Date('2026-11-28T00:00:00.000Z');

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
    closingHour: 11,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  },
  {
    id: 'pajucara',
    ownerId: '11111111-1111-4111-8111-111111111111',
    name: 'Quadra Pajuçara',
    sport: 'FUTSAL',
    address: 'R. Jangadeiros Alagoanos, 820 — Pajuçara',
    pricePerHourInCents: 9000,
    imageUrl: '',
    openingHour: 8,
    closingHour: 22,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  },
];

function createTestApp(initialCourts: Court[] = FIXTURE_COURTS) {
  const userRepository = new InMemoryUserRepository();
  const tokenService = new JwtTokenService('integration-courts-secret', '1h');
  const { authRouter, authMiddleware } = createAuthModule({
    userRepository,
    passwordHasher: new BcryptPasswordHasher(4),
    tokenService,
  });

  const courtRepository = new InMemoryCourtRepository(initialCourts);
  const { courtsRouter } = createCourtsModule({
    courtRepository,
    bookedSlotReader: new InMemoryCourtBookedSlotReader([
      { courtId: 'jatiuca', start: new Date('2026-11-28T09:00:00-03:00') },
    ]),
    authMiddleware,
    clock: () => new Date('2026-11-28T08:30:00-03:00'),
  });

  return { app: createApp({ authRouter, courtsRouter }), courtRepository };
}

async function registerUser(
  app: ReturnType<typeof createApp>,
  email: string,
  fullName = 'Dono Teste',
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

describe('Courts read HTTP endpoints (HU-02)', () => {
  it('GET /courts lists courts and filters by sport and q', async () => {
    const { app } = createTestApp();

    const all = await request(app).get('/courts');
    expect(all.status).toBe(200);
    expect(all.body.courts).toHaveLength(2);
    expect(all.body.courts[0].id).toBe('jatiuca');

    const bySport = await request(app).get('/courts?sport=SOCIETY');
    expect(bySport.status).toBe(200);
    expect(bySport.body.courts.map((c: { id: string }) => c.id)).toEqual(['jatiuca']);

    const byQuery = await request(app).get('/courts?q=pajuçara');
    expect(byQuery.status).toBe(200);
    expect(byQuery.body.courts.map((c: { id: string }) => c.id)).toEqual(['pajucara']);

    const invalidSport = await request(app).get('/courts?sport=INVALID');
    expect(invalidSport.status).toBe(400);
    expect(invalidSport.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /courts/:id returns court details (200) or 404 COURT_NOT_FOUND', async () => {
    const { app } = createTestApp();

    const found = await request(app).get('/courts/jatiuca');
    expect(found.status).toBe(200);
    expect(found.body).toEqual({
      court: {
        id: 'jatiuca',
        ownerId: '11111111-1111-4111-8111-111111111111',
        name: 'Arena Jatiúca',
        sport: 'SOCIETY',
        address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
        pricePerHourInCents: 12000,
        imageUrl: 'https://example.com/jatiuca.jpg',
        openingHour: 8,
        closingHour: 11,
      },
    });

    const missing = await request(app).get('/courts/nao-existe');
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({
      error: {
        code: 'COURT_NOT_FOUND',
        message: 'Quadra não encontrada.',
      },
    });
  });

  it('GET /courts/:id/availability returns 1h slots and validates query/court', async () => {
    const { app } = createTestApp();

    const ok = await request(app).get('/courts/jatiuca/availability?date=2026-11-28');
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({
      courtId: 'jatiuca',
      date: '2026-11-28',
      slots: [
        {
          start: '2026-11-28T11:00:00.000Z',
          end: '2026-11-28T12:00:00.000Z',
          label: '08:00',
          isAvailable: false,
        },
        {
          start: '2026-11-28T12:00:00.000Z',
          end: '2026-11-28T13:00:00.000Z',
          label: '09:00',
          isAvailable: false,
        },
        {
          start: '2026-11-28T13:00:00.000Z',
          end: '2026-11-28T14:00:00.000Z',
          label: '10:00',
          isAvailable: true,
        },
      ],
    });

    const missingDate = await request(app).get('/courts/jatiuca/availability');
    expect(missingDate.status).toBe(400);
    expect(missingDate.body.error.code).toBe('VALIDATION_ERROR');

    const impossibleDate = await request(app).get('/courts/jatiuca/availability?date=2026-02-30');
    expect(impossibleDate.status).toBe(400);
    expect(impossibleDate.body.error.code).toBe('VALIDATION_ERROR');

    const missingCourt = await request(app).get('/courts/inexistente/availability?date=2026-11-28');
    expect(missingCourt.status).toBe(404);
    expect(missingCourt.body.error.code).toBe('COURT_NOT_FOUND');
  });
});

describe('Courts owner HTTP endpoints (HU-05)', () => {
  it('GET /courts/mine requires auth (401) and returns only owner courts (200)', async () => {
    const { app } = createTestApp();

    const unauthenticated = await request(app).get('/courts/mine');
    expect(unauthenticated.status).toBe(401);

    const owner1 = await registerUser(app, 'owner1@exemplo.com', 'Dono Um');
    const owner2 = await registerUser(app, 'owner2@exemplo.com', 'Dono Dois');

    await request(app).post('/courts').set('Authorization', `Bearer ${owner1.token}`).send({
      name: 'Quadra do Dono 1',
      sport: 'BEACH_TENNIS',
      address: 'Rua das Palmeiras, 100',
      pricePerHourInCents: 10000,
      imageUrl: '',
      openingHour: 8,
      closingHour: 22,
    });

    const owner1Courts = await request(app)
      .get('/courts/mine')
      .set('Authorization', `Bearer ${owner1.token}`);
    expect(owner1Courts.status).toBe(200);
    expect(owner1Courts.body.courts).toHaveLength(1);
    expect(owner1Courts.body.courts[0].name).toBe('Quadra do Dono 1');

    const owner2Courts = await request(app)
      .get('/courts/mine')
      .set('Authorization', `Bearer ${owner2.token}`);
    expect(owner2Courts.status).toBe(200);
    expect(owner2Courts.body.courts).toEqual([]);
  });

  it('POST /courts validates input (400 / 422) and creates court (201) appearing in public and mine catalog', async () => {
    const { app } = createTestApp([]);
    const owner = await registerUser(app, 'proprietario@exemplo.com');

    const unauthenticated = await request(app).post('/courts').send({});
    expect(unauthenticated.status).toBe(401);

    const invalidBody = await request(app)
      .post('/courts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        name: '',
        sport: 'SOCIETY',
      });
    expect(invalidBody.status).toBe(400);
    expect(invalidBody.body.error.code).toBe('VALIDATION_ERROR');

    const invalidHours = await request(app)
      .post('/courts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        name: 'Arena Invalida',
        sport: 'SOCIETY',
        address: 'Rua Teste, 10',
        pricePerHourInCents: 10000,
        imageUrl: '',
        openingHour: 22,
        closingHour: 8,
      });
    expect(invalidHours.status).toBe(422);
    expect(invalidHours.body).toEqual({
      error: {
        code: 'INVALID_COURT_DATA',
        message: 'O horário de fechamento deve ser posterior ao de abertura.',
      },
    });

    const created = await request(app)
      .post('/courts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        name: 'Arena Ponta Verde',
        sport: 'BEACH_TENNIS',
        address: 'Av. Dr. Antonio Gouveia, 145',
        pricePerHourInCents: 12000,
        imageUrl: '',
        openingHour: 6,
        closingHour: 22,
      });
    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      court: {
        id: expect.any(String),
        ownerId: owner.userId,
        name: 'Arena Ponta Verde',
        sport: 'BEACH_TENNIS',
        address: 'Av. Dr. Antonio Gouveia, 145',
        pricePerHourInCents: 12000,
        imageUrl: '',
        openingHour: 6,
        closingHour: 22,
      },
    });

    const publicList = await request(app).get('/courts');
    expect(publicList.status).toBe(200);
    expect(publicList.body.courts).toHaveLength(1);
    expect(publicList.body.courts[0].name).toBe('Arena Ponta Verde');
  });
});

describe('Courts manage HTTP endpoints (HU-06)', () => {
  it('PUT /courts/:id validates auth (401), existence (404), ownership (403), data (400/422) and updates (200)', async () => {
    const { app } = createTestApp([]);
    const owner = await registerUser(app, 'owner1@exemplo.com', 'Dono Um');
    const intruder = await registerUser(app, 'intruder@exemplo.com', 'Intruso');

    const created = await request(app)
      .post('/courts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        name: 'Arena Original',
        sport: 'SOCIETY',
        address: 'Rua Original, 100',
        pricePerHourInCents: 10000,
        imageUrl: '',
        openingHour: 8,
        closingHour: 22,
      });
    const courtId = created.body.court.id as string;

    const validUpdatePayload = {
      name: 'Arena Atualizada',
      sport: 'FUTSAL',
      address: 'Rua Atualizada, 200',
      pricePerHourInCents: 15000,
      imageUrl: 'https://example.com/updated.jpg',
      openingHour: 7,
      closingHour: 23,
    };

    const unauthenticated = await request(app).put(`/courts/${courtId}`).send(validUpdatePayload);
    expect(unauthenticated.status).toBe(401);

    const notFound = await request(app)
      .put('/courts/nao-existe')
      .set('Authorization', `Bearer ${owner.token}`)
      .send(validUpdatePayload);
    expect(notFound.status).toBe(404);

    const forbidden = await request(app)
      .put(`/courts/${courtId}`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send(validUpdatePayload);
    expect(forbidden.status).toBe(403);
    expect(forbidden.body).toEqual({
      error: {
        code: 'FORBIDDEN_COURT_ACTION',
        message: 'Você só pode gerenciar quadras que você mesmo cadastrou.',
      },
    });

    const invalidBody = await request(app)
      .put(`/courts/${courtId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: '' });
    expect(invalidBody.status).toBe(400);
    expect(invalidBody.body.error.code).toBe('VALIDATION_ERROR');

    const invalidDomain = await request(app)
      .put(`/courts/${courtId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ ...validUpdatePayload, openingHour: 22, closingHour: 8 });
    expect(invalidDomain.status).toBe(422);
    expect(invalidDomain.body.error.code).toBe('INVALID_COURT_DATA');

    const updated = await request(app)
      .put(`/courts/${courtId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send(validUpdatePayload);
    expect(updated.status).toBe(200);
    expect(updated.body).toEqual({
      court: {
        id: courtId,
        ownerId: owner.userId,
        ...validUpdatePayload,
      },
    });

    const fetched = await request(app).get(`/courts/${courtId}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.court.name).toBe('Arena Atualizada');
  });

  it('DELETE /courts/:id validates auth (401), existence (404), ownership (403) and removes court (204)', async () => {
    const { app } = createTestApp([]);
    const owner = await registerUser(app, 'owner@exemplo.com', 'Dono');
    const intruder = await registerUser(app, 'other@exemplo.com', 'Outro');

    const created = await request(app)
      .post('/courts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        name: 'Arena Temporaria',
        sport: 'VOLLEYBALL',
        address: 'Rua da Praia, 50',
        pricePerHourInCents: 9000,
        imageUrl: '',
        openingHour: 8,
        closingHour: 20,
      });
    const courtId = created.body.court.id as string;

    const unauthenticated = await request(app).delete(`/courts/${courtId}`);
    expect(unauthenticated.status).toBe(401);

    const notFound = await request(app)
      .delete('/courts/inexistente')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(notFound.status).toBe(404);

    const forbidden = await request(app)
      .delete(`/courts/${courtId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN_COURT_ACTION');

    const deleted = await request(app)
      .delete(`/courts/${courtId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(deleted.status).toBe(204);

    const fetchedAfterDelete = await request(app).get(`/courts/${courtId}`);
    expect(fetchedAfterDelete.status).toBe(404);
  });
});
