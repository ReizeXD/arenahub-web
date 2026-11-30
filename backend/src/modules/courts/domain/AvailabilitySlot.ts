import { InvalidAvailabilityDateError } from './CourtErrors';

export interface AvailabilitySlotDTO {
  start: string;
  end: string;
  label: string;
  isAvailable: boolean;
}

export interface ParsedDateParts {
  year: number;
  month: number;
  day: number;
}

export interface BuildAvailabilitySlotsInputDTO {
  dateParts: ParsedDateParts;
  openingHour: number;
  closingHour: number;
  bookedStarts: Date[];
  now: Date;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseAvailabilityDate(date: string): ParsedDateParts {
  if (!DATE_PATTERN.test(date)) {
    throw new InvalidAvailabilityDateError();
  }

  const [yearStr, monthStr, dayStr] = date.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const isValidCalendarDate =
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day;

  if (!isValidCalendarDate) {
    throw new InvalidAvailabilityDateError();
  }

  return { year, month, day };
}

export function buildUtcDayRange(parts: ParsedDateParts): { dayStart: Date; dayEnd: Date } {
  const dayStart = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 0, 0, 0, 0));
  const dayEnd = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1, 0, 0, 0, 0));
  return { dayStart, dayEnd };
}

export function buildAvailabilitySlots(
  input: BuildAvailabilitySlotsInputDTO,
): AvailabilitySlotDTO[] {
  const { dateParts, openingHour, closingHour, bookedStarts, now } = input;
  const bookedTimestamps = new Set(bookedStarts.map((date) => date.getTime()));
  const slots: AvailabilitySlotDTO[] = [];

  for (let hour = openingHour; hour < closingHour; hour += 1) {
    const slotStart = new Date(
      Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, hour, 0, 0, 0),
    );
    const slotEnd = new Date(
      Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day, hour + 1, 0, 0, 0),
    );
    const isPast = slotStart.getTime() <= now.getTime();
    const isBooked = bookedTimestamps.has(slotStart.getTime());

    slots.push({
      start: slotStart.toISOString(),
      end: slotEnd.toISOString(),
      label: `${String(hour).padStart(2, '0')}:00`,
      isAvailable: !isPast && !isBooked,
    });
  }

  return slots;
}
