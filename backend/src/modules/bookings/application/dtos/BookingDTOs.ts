import { BookingCourtSummaryDTO, BookingDTO, UserBookingItemDTO } from '../../domain/Booking';

export type { BookingCourtSummaryDTO, BookingDTO, UserBookingItemDTO };

export interface CreateBookingInputDTO {
  courtId: string;
  userId: string;
  start: string;
}

export interface CreateBookingOutputDTO {
  booking: BookingDTO;
}

export interface ListUserBookingsOutputDTO {
  bookings: UserBookingItemDTO[];
}
