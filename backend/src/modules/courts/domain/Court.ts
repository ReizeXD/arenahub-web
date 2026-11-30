export const SPORTS = ['FUTSAL', 'SOCIETY', 'VOLLEYBALL', 'BEACH_TENNIS', 'BASKETBALL'] as const;

export type Sport = (typeof SPORTS)[number];

export interface Court {
  id: string;
  ownerId: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
  createdAt: Date;
  updatedAt: Date;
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

export interface CourtFilterDTO {
  sport?: Sport;
  query?: string;
}

export function toCourtDTO(court: Court): CourtDTO {
  return {
    id: court.id,
    ownerId: court.ownerId,
    name: court.name,
    sport: court.sport,
    address: court.address,
    pricePerHourInCents: court.pricePerHourInCents,
    imageUrl: court.imageUrl,
    openingHour: court.openingHour,
    closingHour: court.closingHour,
  };
}
