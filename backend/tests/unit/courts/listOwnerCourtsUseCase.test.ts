import { describe, expect, it } from 'vitest';
import { ListOwnerCourtsUseCase } from '../../../src/modules/courts/application/use-cases/ListOwnerCourtsUseCase';
import { Court } from '../../../src/modules/courts/domain/Court';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const NOW = new Date('2026-11-28T10:00:00.000Z');

const SAMPLE_COURTS: Court[] = [
  {
    id: 'court-owner-1',
    ownerId: 'owner-1',
    name: 'Quadra do Dono 1',
    sport: 'SOCIETY',
    address: 'Rua 1',
    pricePerHourInCents: 10000,
    imageUrl: '',
    openingHour: 8,
    closingHour: 22,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'court-owner-2',
    ownerId: 'owner-2',
    name: 'Quadra do Dono 2',
    sport: 'FUTSAL',
    address: 'Rua 2',
    pricePerHourInCents: 8000,
    imageUrl: '',
    openingHour: 8,
    closingHour: 22,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

describe('ListOwnerCourtsUseCase', () => {
  it('returns only courts belonging to the given ownerId', async () => {
    const courtRepository = new InMemoryCourtRepository(SAMPLE_COURTS);
    const useCase = new ListOwnerCourtsUseCase({ courtRepository });

    const result = await useCase.execute('owner-1');

    expect(result.courts).toHaveLength(1);
    expect(result.courts[0].id).toBe('court-owner-1');
    expect(result.courts[0].ownerId).toBe('owner-1');
    expect('createdAt' in result.courts[0]).toBe(false);
  });

  it('returns empty list when owner has no courts', async () => {
    const courtRepository = new InMemoryCourtRepository(SAMPLE_COURTS);
    const useCase = new ListOwnerCourtsUseCase({ courtRepository });

    const result = await useCase.execute('owner-without-courts');

    expect(result.courts).toEqual([]);
  });
});
