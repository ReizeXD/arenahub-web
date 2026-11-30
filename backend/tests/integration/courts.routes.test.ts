import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { createCourtsModule } from '../../src/modules/courts/courts.module';
import { Court } from '../../src/modules/courts/domain/Court';
import { InMemoryCourtBookedSlotReader } from '../support/InMemoryCourtBookedSlotReader';
import { InMemoryCourtRepository } from '../support/InMemoryCourtRepository';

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

function createTestApp() {
  const { courtsRouter } = createCourtsModule({
    courtRepository: new InMemoryCourtRepository(FIXTURE_COURTS),
    bookedSlotReader: new InMemoryCourtBookedSlotReader([
      { courtId: 'jatiuca', start: new Date('2026-11-28T09:00:00.000Z') },
    ]),
    clock: () => new Date('2026-11-28T08:30:00.000Z'),
  });

  return createApp({ courtsRouter });
}

describe('Courts read HTTP endpoints (HU-02)', () => {
  it('GET /courts lists courts and filters by sport and q', async () => {
    const app = createTestApp();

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
    const app = createTestApp();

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
    const app = createTestApp();

    const ok = await request(app).get('/courts/jatiuca/availability?date=2026-11-28');
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({
      courtId: 'jatiuca',
      date: '2026-11-28',
      slots: [
        {
          start: '2026-11-28T08:00:00.000Z',
          end: '2026-11-28T09:00:00.000Z',
          label: '08:00',
          isAvailable: false,
        },
        {
          start: '2026-11-28T09:00:00.000Z',
          end: '2026-11-28T10:00:00.000Z',
          label: '09:00',
          isAvailable: false,
        },
        {
          start: '2026-11-28T10:00:00.000Z',
          end: '2026-11-28T11:00:00.000Z',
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
