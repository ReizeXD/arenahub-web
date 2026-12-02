import { CreateCourtInputDTO, Sport } from '../types/api';

export const MIN_OPENING_HOUR = 5;
export const MAX_OPENING_HOUR = 22;
export const MAX_CLOSING_HOUR = 23;

export interface CourtFormValues {
  name: string;
  sport: Sport;
  address: string;
  priceReais: string;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
}

export function isValidOperatingWindow(openingHour: number, closingHour: number): boolean {
  if (!Number.isInteger(openingHour) || !Number.isInteger(closingHour)) {
    return false;
  }
  return (
    openingHour >= MIN_OPENING_HOUR && closingHour <= MAX_CLOSING_HOUR && openingHour < closingHour
  );
}

export function parsePriceReaisToCents(rawValue: string): number {
  const normalized = rawValue.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return Number.NaN;
  }
  return Math.round(Number(normalized) * 100);
}

export function validateCourtForm(values: CourtFormValues): {
  data?: CreateCourtInputDTO;
  error?: string;
} {
  const name = values.name.trim();
  if (!name) {
    return { error: 'Informe um nome válido para a quadra.' };
  }

  const address = values.address.trim();
  if (!address) {
    return { error: 'Informe o endereço da quadra.' };
  }

  const pricePerHourInCents = parsePriceReaisToCents(values.priceReais);
  if (!Number.isInteger(pricePerHourInCents) || pricePerHourInCents <= 0) {
    return { error: 'O valor por hora deve ser maior que zero.' };
  }

  if (!isValidOperatingWindow(values.openingHour, values.closingHour)) {
    return {
      error: 'O horário de fechamento deve ser posterior ao de abertura (entre 05:00 e 23:00).',
    };
  }

  return {
    data: {
      name,
      sport: values.sport,
      address,
      pricePerHourInCents,
      imageUrl: values.imageUrl.trim(),
      openingHour: values.openingHour,
      closingHour: values.closingHour,
    },
  };
}

export function formatCentsToPriceInput(pricePerHourInCents: number): string {
  return (pricePerHourInCents / 100).toFixed(2).replace('.', ',');
}
