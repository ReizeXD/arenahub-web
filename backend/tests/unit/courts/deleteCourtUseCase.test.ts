import { describe, expect, it } from 'vitest';
import { DeleteCourtUseCase } from '../../../src/modules/courts/application/use-cases/DeleteCourtUseCase';
import { Court } from '../../../src/modules/courts/domain/Court';
import {
  CourtNotFoundError,
  ForbiddenCourtActionError,
} from '../../../src/modules/courts/domain/CourtErrors';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const NOW = new Date('2026-11-28T10:00:00.000Z');

const SAMPLE_COURT: Court = {
  id: 'jatiuca',
  ownerId: 'owner-1',
  name: 'Arena Jatiúca',
  sport: 'SOCIETY',
  address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
  pricePerHourInCents: 12000,
  imageUrl: '',
  openingHour: 8,
  closingHour: 22,
  createdAt: NOW,
  updatedAt: NOW,
};

describe('DeleteCourtUseCase', () => {
  it('deletes own court from repository', async () => {
    const courtRepository = new InMemoryCourtRepository([SAMPLE_COURT]);
    const useCase = new DeleteCourtUseCase({ courtRepository });

    await useCase.execute({ courtId: 'jatiuca', ownerId: 'owner-1' });

    expect(await courtRepository.findById('jatiuca')).toBeNull();
  });

  it('throws CourtNotFoundError when court does not exist', async () => {
    const useCase = new DeleteCourtUseCase({
      courtRepository: new InMemoryCourtRepository([SAMPLE_COURT]),
    });

    await expect(
      useCase.execute({ courtId: 'missing', ownerId: 'owner-1' }),
    ).rejects.toBeInstanceOf(CourtNotFoundError);
  });

  it('throws ForbiddenCourtActionError when another user tries to delete and keeps court intact', async () => {
    const courtRepository = new InMemoryCourtRepository([SAMPLE_COURT]);
    const useCase = new DeleteCourtUseCase({ courtRepository });

    await expect(
      useCase.execute({ courtId: 'jatiuca', ownerId: 'other-user' }),
    ).rejects.toBeInstanceOf(ForbiddenCourtActionError);

    expect(await courtRepository.findById('jatiuca')).not.toBeNull();
  });
});
