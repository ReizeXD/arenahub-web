import {
  BookingDTO,
  CreateBookingInputDTO,
  CreateBookingResponseDTO,
  UserBookingItemDTO,
  UserBookingsResponseDTO,
} from '../types/api';
import { apiRequest } from './apiClient';

export async function createBooking(input: CreateBookingInputDTO): Promise<BookingDTO> {
  const data = await apiRequest<CreateBookingResponseDTO>('/bookings', {
    method: 'POST',
    body: input,
    auth: true,
  });
  return data.booking;
}

export async function listMyBookings(): Promise<UserBookingItemDTO[]> {
  const data = await apiRequest<UserBookingsResponseDTO>('/bookings/me', {
    method: 'GET',
    auth: true,
  });
  return data.bookings;
}
