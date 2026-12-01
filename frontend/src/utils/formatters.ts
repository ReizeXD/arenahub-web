import { AvailabilitySlotDTO, Sport, UserBookingItemDTO } from '../types/api';

export const ALL_SPORTS: readonly Sport[] = [
  'FUTSAL',
  'SOCIETY',
  'VOLLEYBALL',
  'BEACH_TENNIS',
  'BASKETBALL',
];

export const SPORT_LABELS: Record<Sport, string> = {
  FUTSAL: 'Futsal',
  SOCIETY: 'Society',
  VOLLEYBALL: 'Vôlei',
  BEACH_TENNIS: 'Beach Tennis',
  BASKETBALL: 'Basquete',
};

export const SPORT_GRADIENTS: Record<Sport, string> = {
  FUTSAL: 'linear-gradient(135deg, #006948 0%, #0b3b2e 100%)',
  SOCIETY: 'linear-gradient(135deg, #00855d 0%, #004c34 100%)',
  VOLLEYBALL: 'linear-gradient(135deg, #0b4f6c 0%, #0b1c30 100%)',
  BEACH_TENNIS: 'linear-gradient(135deg, #b5651d 0%, #5e300b 100%)',
  BASKETBALL: 'linear-gradient(135deg, #8c2f39 0%, #3a1218 100%)',
};

const BRL_FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(amountInCents: number): string {
  return BRL_FORMATTER.format(amountInCents / 100);
}

export function formatPricePerHour(pricePerHourInCents: number): string {
  return `${formatCurrency(pricePerHourInCents)}/h`;
}

export function formatOperatingHours(openingHour: number, closingHour: number): string {
  const open = String(openingHour).padStart(2, '0');
  const close = String(closingHour).padStart(2, '0');
  return `${open}h às ${close}h`;
}

export function getTodayUtcDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDatePtBr(dateYmd: string): string {
  const [year, month, day] = dateYmd.split('-');
  if (!year || !month || !day) {
    return dateYmd;
  }
  return `${day}/${month}/${year}`;
}

export function formatSlotInterval(slot: AvailabilitySlotDTO): string {
  const endHour = String(new Date(slot.end).getUTCHours()).padStart(2, '0');
  return `${slot.label} – ${endHour}:00`;
}

export function formatIsoDatePtBr(isoDateTime: string): string {
  const dateYmd = new Date(isoDateTime).toISOString().slice(0, 10);
  return formatDatePtBr(dateYmd);
}

function formatUtcTime(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatBookingInterval(startIso: string, endIso: string): string {
  return `${formatUtcTime(startIso)} – ${formatUtcTime(endIso)}`;
}

export function splitAndSortBookings(bookings: UserBookingItemDTO[]): {
  upcoming: UserBookingItemDTO[];
  past: UserBookingItemDTO[];
} {
  const upcoming = bookings
    .filter((item) => !item.isPast)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

  const past = bookings
    .filter((item) => item.isPast)
    .sort((a, b) => Date.parse(b.start) - Date.parse(a.start));

  return { upcoming, past };
}
