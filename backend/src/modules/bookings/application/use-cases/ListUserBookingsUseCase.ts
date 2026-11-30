import { sortUserBookings, toUserBookingItemDTO } from '../../domain/Booking';
import { BookingRepository } from '../../domain/BookingRepository';
import { ListUserBookingsOutputDTO } from '../dtos/BookingDTOs';

export interface ListUserBookingsDeps {
  bookingRepository: BookingRepository;
  clock?: () => Date;
}

export class ListUserBookingsUseCase {
  constructor(private readonly deps: ListUserBookingsDeps) {}

  async execute(userId: string): Promise<ListUserBookingsOutputDTO> {
    const records = await this.deps.bookingRepository.findByUserIdWithCourt(userId);
    const now = (this.deps.clock ?? (() => new Date()))();
    const bookings = sortUserBookings(records.map((record) => toUserBookingItemDTO(record, now)));

    return { bookings };
  }
}
