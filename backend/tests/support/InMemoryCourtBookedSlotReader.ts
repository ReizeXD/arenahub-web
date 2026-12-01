import {
  CourtBookedSlotReader,
  FindBookedStartsInputDTO,
} from '../../src/modules/courts/domain/CourtBookedSlotReader';

export interface BookedSlotFixture {
  courtId: string;
  start: Date;
}

export class InMemoryCourtBookedSlotReader implements CourtBookedSlotReader {
  private readonly bookings: BookedSlotFixture[];

  constructor(initialBookings: BookedSlotFixture[] = []) {
    this.bookings = [...initialBookings];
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
