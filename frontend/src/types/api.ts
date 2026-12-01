export type AppMode = 'athlete' | 'owner';

export type Sport = 'FUTSAL' | 'SOCIETY' | 'VOLLEYBALL' | 'BEACH_TENNIS' | 'BASKETBALL';

export interface ApiErrorDetailDTO {
  code: string;
  message: string;
}

export interface ApiErrorBodyDTO {
  error?: Partial<ApiErrorDetailDTO>;
}

export interface PublicUserDTO {
  id: string;
  fullName: string;
  email: string;
}

export interface RegisterInputDTO {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInputDTO {
  email: string;
  password: string;
}

export interface AuthResponseDTO {
  token: string;
  user: PublicUserDTO;
}

export interface MeResponseDTO {
  user: PublicUserDTO;
}

export interface CourtDTO {
  id: string;
  ownerId: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
}

export interface AvailabilitySlotDTO {
  start: string;
  end: string;
  label: string;
  isAvailable: boolean;
}

export interface BookingDTO {
  id: string;
  courtId: string;
  userId: string;
  start: string;
  end: string;
  durationMinutes: number;
}

export interface BookingCourtSummaryDTO {
  id: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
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

export interface CourtFiltersDTO {
  sport?: Sport;
  query?: string;
}

export interface CourtsListResponseDTO {
  courts: CourtDTO[];
}

export interface CourtDetailResponseDTO {
  court: CourtDTO;
}

export interface CourtAvailabilityResponseDTO {
  courtId: string;
  date: string;
  slots: AvailabilitySlotDTO[];
}

export interface CreateBookingInputDTO {
  courtId: string;
  start: string;
}

export interface CreateBookingResponseDTO {
  booking: BookingDTO;
}

export interface UserBookingsResponseDTO {
  bookings: UserBookingItemDTO[];
}

export interface CreateCourtInputDTO {
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
}

export interface UpdateCourtInputDTO {
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
}
