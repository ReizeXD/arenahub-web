import { describe, expect, it } from 'vitest';
import { ListUserBookingsUseCase } from '../../../src/modules/bookings/application/use-cases/ListUserBookingsUseCase';
import { Booking } from '../../../src/modules/bookings/domain/Booking';
import { Court } from '../../../src/modules/courts/domain/Court';
import { InMemoryBookingRepository } from '../../support/InMemoryBookingRepository';
import { InMemoryCourtRepository } from '../../support/InMemoryCourtRepository';

const NOW = new Date('2026-11-28T15:30:00.000Z');

const COURTS: Court[] = [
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
];

describe('ListUserBookingsUseCase', () => {
  it('returns empty list when user has no bookings', async () => {
    const courtRepository = new InMemoryCourtRepository(COURTS);
    const bookingRepository = new InMemoryBookingRepository({ courtReader: courtRepository });
    const useCase = new ListUserBookingsUseCase({ bookingRepository, clock: () => NOW });

    const result = await useCase.execute('user-1');
    expect(result).toEqual({ bookings: [] });
  });

  it('filters by user, computes isPast using booking.end < now, enriches court and sorts upcoming ASC then past DESC', async () => {
    const initialBookings: Booking[] = [
      {
        id: 'past-older',
        courtId: 'jatiuca',
        userId: 'user-1',
        start: new Date('2026-11-26T18:00:00.000Z'),
        durationMinutes: 60,
        createdAt: NOW,
      },
      {
        id: 'upcoming-later',
        courtId: 'pajucara',
        userId: 'user-1',
        start: new Date('2026-11-30T19:00:00.000Z'),
        durationMinutes: 60,
        createdAt: NOW,
      },
      {
        id: 'in-progress-is-upcoming',
        courtId: 'jatiuca',
        userId: 'user-1',
        start: new Date('2026-11-28T15:00:00.000Z'), // ends 16:00 > 15:30 => isPast: false
        durationMinutes: 60,
        createdAt: NOW,
      },
      {
        id: 'past-recent',
        courtId: 'pajucara',
        userId: 'user-1',
        start: new Date('2026-11-28T14:00:00.000Z'), // ended 15:00 < 15:30 => isPast: true
        durationMinutes: 60,
        createdAt: NOW,
      },
      {
        id: 'other-user-booking',
        courtId: 'jatiuca',
        userId: 'user-2',
        start: new Date('2026-11-29T19:00:00.000Z'),
        durationMinutes: 60,
        createdAt: NOW,
      },
    ];

    const courtRepository = new InMemoryCourtRepository(COURTS);
    const bookingRepository = new InMemoryBookingRepository({
      courtReader: courtRepository,
      initialBookings,
    });
    const useCase = new ListUserBookingsUseCase({ bookingRepository, clock: () => NOW });

    const result = await useCase.execute('user-1');

    expect(result.bookings.map((b) => ({ id: b.id, isPast: b.isPast }))).toEqual([
      { id: 'in-progress-is-upcoming', isPast: false },
      { id: 'upcoming-later', isPast: false },
      { id: 'past-recent', isPast: true },
      { id: 'past-older', isPast: true },
    ]);

    expect(result.bookings[0]).toEqual({
      id: 'in-progress-is-upcoming',
      courtId: 'jatiuca',
      userId: 'user-1',
      start: '2026-11-28T15:00:00.000Z',
      end: '2026-11-28T16:00:00.000Z',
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
  });
});
