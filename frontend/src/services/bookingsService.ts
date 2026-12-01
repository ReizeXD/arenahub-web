import { BookingDTO, CreateBookingInputDTO, CreateBookingResponseDTO } from '../types/api';
import { apiRequest } from './apiClient';

export async function createBooking(input: CreateBookingInputDTO): Promise<BookingDTO> {
  const data = await apiRequest<CreateBookingResponseDTO>('/bookings', {
    method: 'POST',
    body: input,
    auth: true,
  });
  return data.booking;
}
