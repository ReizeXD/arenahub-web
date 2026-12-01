import { InvalidCourtDataError } from './CourtErrors';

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

export interface CreateCourtRecordDTO {
  ownerId: string;
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl?: string;
  openingHour: number;
  closingHour: number;
}

export interface UpdateCourtRecordDTO {
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
}

export interface CourtInvariantsInputDTO {
  name: string;
  sport: Sport;
  address: string;
  pricePerHourInCents: number;
  openingHour: number;
  closingHour: number;
}

function assertRequiredStrings(name: string, address: string): void {
  if (!name || !name.trim()) {
    throw new InvalidCourtDataError('Informe um nome válido para a quadra.');
  }

  if (!address || !address.trim()) {
    throw new InvalidCourtDataError('Informe o endereço da quadra.');
  }
}

function assertOperatingHours(openingHour: number, closingHour: number): void {
  const isInteger = Number.isInteger(openingHour) && Number.isInteger(closingHour);
  const isInRange = openingHour >= 0 && closingHour <= 24;
  const isChronological = openingHour < closingHour;

  if (!isInteger || !isInRange || !isChronological) {
    throw new InvalidCourtDataError('O horário de fechamento deve ser posterior ao de abertura.');
  }
}

export function assertCourtInvariants(input: CourtInvariantsInputDTO): void {
  assertRequiredStrings(input.name, input.address);

  if (!SPORTS.includes(input.sport)) {
    throw new InvalidCourtDataError('Modalidade esportiva inválida.');
  }

  if (!Number.isInteger(input.pricePerHourInCents) || input.pricePerHourInCents <= 0) {
    throw new InvalidCourtDataError('O valor por hora deve ser maior que zero.');
  }

  assertOperatingHours(input.openingHour, input.closingHour);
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
