export const ARENA_UTC_OFFSET_HOURS = -3;
export const ARENA_UTC_OFFSET_MS = ARENA_UTC_OFFSET_HOURS * 60 * 60 * 1000;

export interface ArenaClockParts {
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
}

export function toArenaDate(year: number, month: number, day: number, hour = 0): Date {
  return new Date(Date.UTC(year, month - 1, day, hour - ARENA_UTC_OFFSET_HOURS, 0, 0, 0));
}

export function getArenaClockParts(date: Date): ArenaClockParts {
  const shifted = new Date(date.getTime() + ARENA_UTC_OFFSET_MS);
  return {
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
    millisecond: shifted.getUTCMilliseconds(),
  };
}
