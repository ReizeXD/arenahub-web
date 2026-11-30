import { describe, expect, it } from 'vitest';
import { GetCourtByIdUseCase } from '../../../src/modules/courts/application/use-cases/GetCourtByIdUseCase';
import { Court } from '../../../src/modules/courts/domain/Court';
import { CourtNotFoundError } from '../../../src/modules/courts/domain/CourtErrors';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const NOW = new Date('2026-11-28T10:00:00.000Z');

const SAMPLE_COURT: Court = {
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
};

describe('GetCourtByIdUseCase', () => {
  it('returns court DTO when court exists', async () => {
    const useCase = new GetCourtByIdUseCase({
      courtRepository: new InMemoryCourtRepository([SAMPLE_COURT]),
    });

    const result = await useCase.execute('jatiuca');

    expect(result.court).toEqual({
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
  });

  it('throws CourtNotFoundError when court does not exist', async () => {
    const useCase = new GetCourtByIdUseCase({
      courtRepository: new InMemoryCourtRepository([SAMPLE_COURT]),
    });

    await expect(useCase.execute('unknown-court')).rejects.toBeInstanceOf(CourtNotFoundError);
  });
});
