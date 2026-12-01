import { describe, expect, it } from 'vitest';
import { CreateBookingUseCase } from '../../../src/modules/bookings/application/use-cases/CreateBookingUseCase';
import {
  BookingCourtNotFoundError,
  InvalidBookingStartError,
  OutsideOperatingHoursError,
  SlotInThePastError,
  SlotUnavailableError,
} from '../../../src/modules/bookings/domain/BookingErrors';
import { Court } from '../../../src/modules/courts/domain/Court';
import { InMemoryBookingRepository } from '../../support/InMemoryBookingRepository';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const NOW = new Date('2026-11-28T12:00:00-03:00');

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

function buildSut() {
  const courtRepository = new InMemoryCourtRepository([SAMPLE_COURT]);
  const bookingRepository = new InMemoryBookingRepository({ courtReader: courtRepository });
  const useCase = new CreateBookingUseCase({
    bookingRepository,
    courtReader: courtRepository,
    clock: () => NOW,
  });

  return { useCase, bookingRepository };
}

describe('CreateBookingUseCase', () => {
  it('creates a 1h booking in UTC-3 and returns BookingDTO with calculated end', async () => {
    const { useCase } = buildSut();

    const result = await useCase.execute({
      courtId: 'jatiuca',
      userId: 'user-1',
      start: '2026-11-28T21:00:00-03:00',
    });

    expect(result).toEqual({
      booking: {
        id: expect.any(String),
        courtId: 'jatiuca',
        userId: 'user-1',
        start: '2026-11-29T00:00:00.000Z',
        end: '2026-11-29T01:00:00.000Z',
        durationMinutes: 60,
      },
    });
  });

  it('throws BookingCourtNotFoundError when court does not exist', async () => {
    const { useCase } = buildSut();

    await expect(
      useCase.execute({
        courtId: 'missing-court',
        userId: 'user-1',
        start: '2026-11-28T19:00:00-03:00',
      }),
    ).rejects.toBeInstanceOf(BookingCourtNotFoundError);
  });

  it('throws InvalidBookingStartError when start is not ISO 8601 with timezone', async () => {
    const { useCase } = buildSut();

    await expect(
      useCase.execute({
        courtId: 'jatiuca',
        userId: 'user-1',
        start: '2026-11-28 19:00',
      }),
    ).rejects.toBeInstanceOf(InvalidBookingStartError);
  });

  it.each(['2026-11-28T11:00:00-03:00', '2026-11-28T12:00:00-03:00'])(
    'throws SlotInThePastError for past or current start %s',
    async (pastStart) => {
      const { useCase } = buildSut();

      await expect(
        useCase.execute({
          courtId: 'jatiuca',
          userId: 'user-1',
          start: pastStart,
        }),
      ).rejects.toBeInstanceOf(SlotInThePastError);
    },
  );

  it.each([
    '2026-11-29T07:00:00-03:00',
    '2026-11-28T22:00:00-03:00',
    '2026-11-28T19:30:00-03:00',
    '2026-11-28T19:00:15-03:00',
  ])(
    'throws OutsideOperatingHoursError when outside operating hours or non-whole hour (%s)',
    async (invalidHourStart) => {
      const { useCase } = buildSut();

      await expect(
        useCase.execute({
          courtId: 'jatiuca',
          userId: 'user-1',
          start: invalidHourStart,
        }),
      ).rejects.toBeInstanceOf(OutsideOperatingHoursError);
    },
  );

  it('throws SlotUnavailableError on duplicate slot including concurrent attempts', async () => {
    const { useCase } = buildSut();

    await useCase.execute({
      courtId: 'jatiuca',
      userId: 'user-1',
      start: '2026-11-28T19:00:00-03:00',
    });

    await expect(
      useCase.execute({
        courtId: 'jatiuca',
        userId: 'user-2',
        start: '2026-11-28T22:00:00.000Z',
      }),
    ).rejects.toBeInstanceOf(SlotUnavailableError);
  });
});
