import { randomUUID } from 'node:crypto';
import {
  Booking,
  BookingWithCourt,
  CreateBookingRecordDTO,
} from '../../src/modules/bookings/domain/Booking';
import { BookingCourtReader } from '../../src/modules/bookings/domain/BookingCourtReader';
import { SlotUnavailableError } from '../../src/modules/bookings/domain/BookingErrors';
import { BookingRepository } from '../../src/modules/bookings/domain/BookingRepository';
import {
  CourtBookedSlotReader,
  FindBookedStartsInputDTO,
} from '../../src/modules/courts/domain/CourtBookedSlotReader';

export interface InMemoryBookingRepositoryOptions {
  courtReader: BookingCourtReader;
  initialBookings?: Booking[];
}

export class InMemoryBookingRepository implements BookingRepository, CourtBookedSlotReader {
  private readonly courtReader: BookingCourtReader;
  private readonly bookings: Booking[];

  constructor({ courtReader, initialBookings = [] }: InMemoryBookingRepositoryOptions) {
    this.courtReader = courtReader;
    this.bookings = [...initialBookings];
  }

  async findByCourtAndStart(courtId: string, start: Date): Promise<Booking | null> {
    return (
      this.bookings.find(
        (booking) => booking.courtId === courtId && booking.start.getTime() === start.getTime(),
      ) ?? null
    );
  }

  async create(data: CreateBookingRecordDTO): Promise<Booking> {
    const existing = await this.findByCourtAndStart(data.courtId, data.start);
    if (existing) {
      throw new SlotUnavailableError();
    }

    const booking: Booking = {
      id: randomUUID(),
      courtId: data.courtId,
      userId: data.userId,
      start: data.start,
      durationMinutes: data.durationMinutes,
      createdAt: new Date(),
    };

    this.bookings.push(booking);
    return booking;
  }

  async findByUserIdWithCourt(userId: string): Promise<BookingWithCourt[]> {
    const userBookings = this.bookings.filter((booking) => booking.userId === userId);
    const items: BookingWithCourt[] = [];

    for (const booking of userBookings) {
      const court = await this.courtReader.findById(booking.courtId);
      if (!court) {
        continue;
      }

      items.push({
        booking,
        court: {
          id: court.id,
          name: court.name,
          sport: court.sport,
          address: court.address,
          pricePerHourInCents: court.pricePerHourInCents,
          imageUrl: court.imageUrl,
        },
      });
    }

    return items;
  }

  async findBookedStarts({ courtId, dayStart, dayEnd }: FindBookedStartsInputDTO): Promise<Date[]> {
    return this.bookings
      .filter(
        (booking) =>
          booking.courtId === courtId &&
          booking.start.getTime() >= dayStart.getTime() &&
          booking.start.getTime() < dayEnd.getTime(),
      )
      .map((booking) => booking.start);
  }
}
