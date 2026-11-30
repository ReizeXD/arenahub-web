import { Booking, BookingWithCourt, CreateBookingRecordDTO } from './Booking';

export interface BookingRepository {
  findByCourtAndStart(courtId: string, start: Date): Promise<Booking | null>;
  create(data: CreateBookingRecordDTO): Promise<Booking>;
  findByUserIdWithCourt(userId: string): Promise<BookingWithCourt[]>;
}
