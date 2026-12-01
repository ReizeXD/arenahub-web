import { getArenaClockParts } from '../../../shared/domain/timezone';
import {
  InvalidBookingStartError,
  OutsideOperatingHoursError,
  SlotInThePastError,
} from './BookingErrors';

export const DEFAULT_BOOKING_DURATION_MINUTES = 60;
const MS_PER_MINUTE = 60_000;
const ISO_DATETIME_WITH_OFFSET_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export interface Booking {
  id: string;
  courtId: string;
  userId: string;
  start: Date;
  durationMinutes: number;
  createdAt: Date;
}

export interface BookingCourtSummaryDTO {
  id: string;
  name: string;
  sport: string;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
}

export interface BookingWithCourt {
  booking: Booking;
  court: BookingCourtSummaryDTO;
}

export interface CreateBookingRecordDTO {
  courtId: string;
  userId: string;
  start: Date;
  durationMinutes: number;
}

export interface BookingDTO {
  id: string;
  courtId: string;
  userId: string;
  start: string;
  end: string;
  durationMinutes: number;
}

export interface UserBookingItemDTO {
  id: string;
  courtId: string;
  userId: string;
  start: string;
  end: string;
  durationMinutes: number;
  isPast: boolean;
  court: BookingCourtSummaryDTO;
}

export interface ValidateBookingSlotInputDTO {
  start: Date;
  now: Date;
  openingHour: number;
  closingHour: number;
}

export function calculateBookingEnd(start: Date, durationMinutes: number): Date {
  return new Date(start.getTime() + durationMinutes * MS_PER_MINUTE);
}

export function parseBookingStart(startIso: string): Date {
  if (!ISO_DATETIME_WITH_OFFSET_PATTERN.test(startIso)) {
    throw new InvalidBookingStartError();
  }

  const parsed = new Date(startIso);
  if (Number.isNaN(parsed.getTime())) {
    throw new InvalidBookingStartError();
  }

  return parsed;
}

export function assertBookingSlotRules({
  start,
  now,
  openingHour,
  closingHour,
}: ValidateBookingSlotInputDTO): void {
  if (start.getTime() <= now.getTime()) {
    throw new SlotInThePastError();
  }

  const { hour, minute, second, millisecond } = getArenaClockParts(start);
  const isWholeHour = minute === 0 && second === 0 && millisecond === 0;
  const isWithinOperatingHours = hour >= openingHour && hour < closingHour;

  if (!isWholeHour || !isWithinOperatingHours) {
    throw new OutsideOperatingHoursError();
  }
}

export function toBookingDTO(booking: Booking): BookingDTO {
  const end = calculateBookingEnd(booking.start, booking.durationMinutes);
  return {
    id: booking.id,
    courtId: booking.courtId,
    userId: booking.userId,
    start: booking.start.toISOString(),
    end: end.toISOString(),
    durationMinutes: booking.durationMinutes,
  };
}

export function toUserBookingItemDTO(item: BookingWithCourt, now: Date): UserBookingItemDTO {
  const end = calculateBookingEnd(item.booking.start, item.booking.durationMinutes);
  return {
    id: item.booking.id,
    courtId: item.booking.courtId,
    userId: item.booking.userId,
    start: item.booking.start.toISOString(),
    end: end.toISOString(),
    durationMinutes: item.booking.durationMinutes,
    isPast: end.getTime() < now.getTime(),
    court: item.court,
  };
}

export function sortUserBookings(items: UserBookingItemDTO[]): UserBookingItemDTO[] {
  const upcoming = items
    .filter((item) => !item.isPast)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

  const past = items
    .filter((item) => item.isPast)
    .sort((a, b) => Date.parse(b.start) - Date.parse(a.start));

  return [...upcoming, ...past];
}
