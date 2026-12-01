import { describe, expect, it } from 'vitest';
import { GetCourtAvailabilityUseCase } from '../../../src/modules/courts/application/use-cases/GetCourtAvailabilityUseCase';
import { Court } from '../../../src/modules/courts/domain/Court';
import {
  CourtNotFoundError,
  InvalidAvailabilityDateError,
} from '../../../src/modules/courts/domain/CourtErrors';
import { InMemoryCourtBookedSlotReader } from '../../support/InMemoryCourtBookedSlotReader';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const COURT: Court = {
  id: 'jatiuca',
  ownerId: 'owner-1',
  name: 'Arena Jatiúca',
  sport: 'SOCIETY',
  address: 'Av. Álvaro Otacílio, 3000 — Jatiúca',
  pricePerHourInCents: 12000,
  imageUrl: '',
  openingHour: 8,
  closingHour: 12,
  createdAt: new Date('2026-11-28T00:00:00.000Z'),
  updatedAt: new Date('2026-11-28T00:00:00.000Z'),
};

describe('GetCourtAvailabilityUseCase', () => {
  it('generates 1h slots in UTC-3 and marks past and booked slots as unavailable', async () => {
    const useCase = new GetCourtAvailabilityUseCase({
      courtRepository: new InMemoryCourtRepository([COURT]),
      bookedSlotReader: new InMemoryCourtBookedSlotReader([
        { courtId: 'jatiuca', start: new Date('2026-11-28T10:00:00-03:00') },
        { courtId: 'other-court', start: new Date('2026-11-28T11:00:00-03:00') },
      ]),
      clock: () => new Date('2026-11-28T09:15:00-03:00'),
    });

    const result = await useCase.execute({ courtId: 'jatiuca', date: '2026-11-28' });

    expect(result).toEqual({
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
          isAvailable: false,
        },
        {
          start: '2026-11-28T14:00:00.000Z',
          end: '2026-11-28T15:00:00.000Z',
          label: '11:00',
          isAvailable: true,
        },
      ],
    });
  });

  it('keeps local evening slots available at 16:22-03:00 including 21:00 (00:00Z next day)', async () => {
    const eveningCourt: Court = { ...COURT, openingHour: 16, closingHour: 22 };
    const useCase = new GetCourtAvailabilityUseCase({
      courtRepository: new InMemoryCourtRepository([eveningCourt]),
      bookedSlotReader: new InMemoryCourtBookedSlotReader([
        { courtId: 'jatiuca', start: new Date('2026-12-01T21:00:00-03:00') },
      ]),
      clock: () => new Date('2026-12-01T16:22:00-03:00'),
    });

    const result = await useCase.execute({ courtId: 'jatiuca', date: '2026-12-01' });

    expect(result.slots.map((s) => ({ label: s.label, isAvailable: s.isAvailable }))).toEqual([
      { label: '16:00', isAvailable: false },
      { label: '17:00', isAvailable: true },
      { label: '18:00', isAvailable: true },
      { label: '19:00', isAvailable: true },
      { label: '20:00', isAvailable: true },
      { label: '21:00', isAvailable: false },
    ]);
  });

  it('throws CourtNotFoundError when court does not exist', async () => {
    const useCase = new GetCourtAvailabilityUseCase({
      courtRepository: new InMemoryCourtRepository([]),
      bookedSlotReader: new InMemoryCourtBookedSlotReader([]),
      clock: () => new Date('2026-11-28T00:00:00-03:00'),
    });

    await expect(
      useCase.execute({ courtId: 'missing', date: '2026-11-28' }),
    ).rejects.toBeInstanceOf(CourtNotFoundError);
  });

  it.each(['2026-02-30', '28-11-2026', 'invalid'])(
    'throws InvalidAvailabilityDateError for invalid date %s',
    async (invalidDate) => {
      const useCase = new GetCourtAvailabilityUseCase({
        courtRepository: new InMemoryCourtRepository([COURT]),
        bookedSlotReader: new InMemoryCourtBookedSlotReader([]),
      });

      await expect(
        useCase.execute({ courtId: 'jatiuca', date: invalidDate }),
      ).rejects.toBeInstanceOf(InvalidAvailabilityDateError);
    },
  );
});
