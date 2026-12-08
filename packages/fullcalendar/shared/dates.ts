// Sample dates relative to today, as the local ISO strings FullCalendar parses
//
// Every example's events sit around the current date, so the calendar a reader opens is never
// empty. The strings carry no offset, so FullCalendar reads them in the calendar's time zone
// (`'local'` unless an example sets `timeZone`).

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

/** A seeded random number generator (mulberry32), so generated events are the same on every visit. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
