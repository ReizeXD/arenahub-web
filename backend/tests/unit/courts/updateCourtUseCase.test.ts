import { describe, expect, it } from 'vitest';
import { UpdateCourtUseCase } from '../../../src/modules/courts/application/use-cases/UpdateCourtUseCase';
import { Court } from '../../../src/modules/courts/domain/Court';
import {
  CourtNotFoundError,
  ForbiddenCourtActionError,
  InvalidCourtDataError,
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

describe('UpdateCourtUseCase', () => {
  it('updates own court, trims fields and returns updated CourtDTO', async () => {
    const courtRepository = new InMemoryCourtRepository([SAMPLE_COURT]);
    const useCase = new UpdateCourtUseCase({ courtRepository });

    const result = await useCase.execute({
      courtId: 'jatiuca',
      ownerId: 'owner-1',
      name: '  Arena Jatiúca Renovada  ',
      sport: 'FUTSAL',
      address: '  Av. Álvaro Otacílio, 3200  ',
      pricePerHourInCents: 14000,
      imageUrl: '  https://example.com/new.jpg  ',
      openingHour: 7,
      closingHour: 23,
    });

    expect(result.court).toEqual({
      id: 'jatiuca',
      ownerId: 'owner-1',
      name: 'Arena Jatiúca Renovada',
      sport: 'FUTSAL',
      address: 'Av. Álvaro Otacílio, 3200',
      pricePerHourInCents: 14000,
      imageUrl: 'https://example.com/new.jpg',
      openingHour: 7,
      closingHour: 23,
    });
  });

  it('throws CourtNotFoundError when court does not exist', async () => {
    const useCase = new UpdateCourtUseCase({
      courtRepository: new InMemoryCourtRepository([SAMPLE_COURT]),
    });

    await expect(
      useCase.execute({
        courtId: 'missing',
        ownerId: 'owner-1',
        name: 'Nova Quadra',
        sport: 'SOCIETY',
        address: 'Rua Teste, 10',
        pricePerHourInCents: 10000,
        openingHour: 8,
        closingHour: 22,
      }),
    ).rejects.toBeInstanceOf(CourtNotFoundError);
  });

  it('throws ForbiddenCourtActionError when another user tries to update', async () => {
    const useCase = new UpdateCourtUseCase({
      courtRepository: new InMemoryCourtRepository([SAMPLE_COURT]),
    });

    await expect(
      useCase.execute({
        courtId: 'jatiuca',
        ownerId: 'other-user',
        name: 'Arena Hackeada',
        sport: 'SOCIETY',
        address: 'Rua Teste, 10',
        pricePerHourInCents: 10000,
        openingHour: 8,
        closingHour: 22,
      }),
    ).rejects.toBeInstanceOf(ForbiddenCourtActionError);
  });

  it('throws InvalidCourtDataError when invariants are violated', async () => {
    const useCase = new UpdateCourtUseCase({
      courtRepository: new InMemoryCourtRepository([SAMPLE_COURT]),
    });

    await expect(
      useCase.execute({
        courtId: 'jatiuca',
        ownerId: 'owner-1',
        name: 'Arena Jatiúca',
        sport: 'SOCIETY',
        address: 'Rua Teste, 10',
        pricePerHourInCents: 0,
        openingHour: 22,
        closingHour: 8,
      }),
    ).rejects.toBeInstanceOf(InvalidCourtDataError);
  });
});
