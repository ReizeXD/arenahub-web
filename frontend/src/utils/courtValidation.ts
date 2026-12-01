import { CreateCourtInputDTO, Sport } from '../types/api';

export interface CourtFormValues {
  name: string;
  sport: Sport;
  address: string;
  priceReais: string;
  imageUrl: string;
  openingHour: number;
  closingHour: number;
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

  const areHoursValid =
    values.openingHour >= 0 && values.closingHour <= 24 && values.openingHour < values.closingHour;
  if (!areHoursValid) {
    return { error: 'O horário de fechamento deve ser posterior ao de abertura.' };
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
