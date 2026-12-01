import { AvailabilitySlotDTO } from '../../domain/AvailabilitySlot';
import { CourtDTO, CourtFilterDTO, Sport } from '../../domain/Court';

export type { AvailabilitySlotDTO, CourtDTO, CourtFilterDTO };

export interface ListCourtsInputDTO {
  sport?: Sport;
  query?: string;
}

export interface ListCourtsOutputDTO {
  courts: CourtDTO[];
}

export interface GetCourtByIdOutputDTO {
  court: CourtDTO;
}

export interface GetCourtAvailabilityInputDTO {
  courtId: string;
  date: string;
}

export interface GetCourtAvailabilityOutputDTO {
  courtId: string;
  date: string;
  slots: AvailabilitySlotDTO[];
}

export interface CreateCourtInputDTO {
  ownerId: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl?: string;
  openingHour: number;
  closingHour: number;
}

export interface CreateCourtOutputDTO {
  court: CourtDTO;
}

export interface ListOwnerCourtsOutputDTO {
  courts: CourtDTO[];
}

export interface UpdateCourtInputDTO {
  courtId: string;
  ownerId: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl?: string;
  openingHour: number;
  closingHour: number;
}

export interface UpdateCourtOutputDTO {
  court: CourtDTO;
}

export interface DeleteCourtInputDTO {
  courtId: string;
  ownerId: string;
}
