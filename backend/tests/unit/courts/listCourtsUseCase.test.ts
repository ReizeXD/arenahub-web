import { describe, expect, it } from 'vitest';
import { ListCourtsUseCase } from '../../../src/modules/courts/application/use-cases/ListCourtsUseCase';
import { Court } from '../../../src/modules/courts/domain/Court';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const NOW = new Date('2026-11-28T10:00:00.000Z');

const SAMPLE_COURTS: Court[] = [
  {
    id: 'pajucara',
    ownerId: 'owner-1',
    name: 'Quadra Pajuçara',
    sport: 'FUTSAL',
    address: 'R. Jangadeiros Alagoanos, 820 — Pajuçara',
    pricePerHourInCents: 9000,
    imageUrl: '',
    openingHour: 8,
    closingHour: 22,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'jatiuca',
    ownerId: 'owner-1',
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
  {
    id: 'cruz-das-almas',
    ownerId: 'owner-1',
    name: 'Society Cruz das Almas',
    sport: 'SOCIETY',
    address: 'R. Epaminondas Gracindo, 410 — Cruz das Almas',
    pricePerHourInCents: 11000,
    imageUrl: '',
    openingHour: 8,
    closingHour: 23,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

describe('ListCourtsUseCase', () => {
  it('lists all courts ordered by name without internal timestamp fields', async () => {
    const useCase = new ListCourtsUseCase({
      courtRepository: new InMemoryCourtRepository(SAMPLE_COURTS),
    });

    const result = await useCase.execute({});

    expect(result.courts.map((c) => c.id)).toEqual(['jatiuca', 'pajucara', 'cruz-das-almas']);
    expect(result.courts[0]).toEqual({
      id: 'jatiuca',
      ownerId: 'owner-1',
      name: 'Arena Jatiúca',
      sport: 'SOCIETY',
      address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
      pricePerHourInCents: 12000,
      imageUrl: 'https://example.com/jatiuca.jpg',
      openingHour: 8,
      closingHour: 22,
    });
    expect('createdAt' in result.courts[0]).toBe(false);
    expect('updatedAt' in result.courts[0]).toBe(false);
  });

  it('filters courts by sport', async () => {
    const useCase = new ListCourtsUseCase({
      courtRepository: new InMemoryCourtRepository(SAMPLE_COURTS),
    });

    const result = await useCase.execute({ sport: 'SOCIETY' });

    expect(result.courts.map((c) => c.id)).toEqual(['jatiuca', 'cruz-das-almas']);
  });

  it('filters courts case-insensitively by name or address', async () => {
    const useCase = new ListCourtsUseCase({
      courtRepository: new InMemoryCourtRepository(SAMPLE_COURTS),
    });

    const byName = await useCase.execute({ query: '  jatiúca  ' });
    expect(byName.courts.map((c) => c.id)).toEqual(['jatiuca']);

    const byAddress = await useCase.execute({ query: 'JANGADEIROS' });
    expect(byAddress.courts.map((c) => c.id)).toEqual(['pajucara']);
  });

  it('combines sport and query filters and returns empty list when nothing matches', async () => {
    const useCase = new ListCourtsUseCase({
      courtRepository: new InMemoryCourtRepository(SAMPLE_COURTS),
    });

    const combined = await useCase.execute({ sport: 'SOCIETY', query: 'cruz' });
    expect(combined.courts.map((c) => c.id)).toEqual(['cruz-das-almas']);

    const empty = await useCase.execute({ sport: 'VOLLEYBALL' });
    expect(empty.courts).toEqual([]);
  });
});
