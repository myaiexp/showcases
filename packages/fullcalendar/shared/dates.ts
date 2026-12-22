// Sample dates relative to today, as the local ISO strings FullCalendar parses
//
// Every example's events sit around the current date, so the calendar a reader opens is never
// empty. The strings carry no offset, so FullCalendar reads them in the calendar's time zone
// (`'local'` unless an example sets `timeZone`).
export { seeded } from '@/random.ts';

const pad = (n: number): string => String(n).padStart(2, '0');

function shifted(offset: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

const ymd = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 'YYYY-MM-DD' for today plus `offset` days. */
export function day(offset = 0): string {
  return ymd(shifted(offset));
}

/** 'YYYY-MM-DDTHH:mm:00' for today plus `offset` days, at `time` ('HH:mm'). */
export function at(offset: number, time: string): string {
  return `${day(offset)}T${time}:00`;
}

/** Days from today to weekday `n` of this week (0 = Sunday … 6 = Saturday). */
export function weekday(n: number): number {
  return n - new Date().getDay();
}

/** 'YYYY-MM-DD' of day `date` (1–31) of this month, or of a month `monthOffset` away. */
export function monthDay(date: number, monthOffset = 0): string {
  const d = new Date();
  return ymd(new Date(d.getFullYear(), d.getMonth() + monthOffset, date, 12));
}
