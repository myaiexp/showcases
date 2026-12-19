// Solar position: declination, subsolar point and day length from a date, accurate to minutes
const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
/** Tilt of Earth's axis in degrees: the largest the sun's declination can be. */
export const TILT = 23.44;
/** The piece's calendar: a plain 365-day year, 1 January is day 1. */
export const YEAR_START = Date.UTC(2025, 0, 1);
/** The sun's centre counts as risen at -0.833 degrees: its radius plus atmospheric refraction. */
const HORIZON = -0.833;

/** Day of year as a fraction: 1.0 is 00:00 UTC on 1 January. */
export function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return (date.getTime() - start) / DAY_MS + 1;
}

/** The date at `hour` UTC on day number `day`; the day's fraction is ignored, so the clock is only `hour`. */
export function dateOf(day: number, hour: number): Date {
  return new Date(YEAR_START + (Math.floor(day) - 1) * DAY_MS + hour * 3_600_000);
}

/** Solar declination in degrees for a (fractional) day of year: the latitude the sun is overhead. */
export function declination(day: number): number {
  const w = (2 * Math.PI) / 365.24;
  const angle = w * (day + 10) + 2 * 0.0167 * Math.sin(w * (day - 2));
  return -Math.asin(Math.sin(TILT * RAD) * Math.cos(angle)) / RAD;
}

/** Equation of time in minutes: how far the real sun runs ahead of the mean one. */
export function equationOfTime(day: number): number {
  const b = (2 * Math.PI * (day - 81)) / 365;
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

/** [longitude, latitude] in degrees of the point where the sun is straight overhead. */
export function subsolar(date: Date): [number, number] {
  const day = dayOfYear(date);
  const utc = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600 + date.getUTCMilliseconds() / 3_600_000;
  const lon = (12 - utc) * 15 - equationOfTime(day) / 4;
  return [((((lon + 180) % 360) + 360) % 360) - 180, declination(day)];
}

/** Hours of daylight (0 to 24) at a latitude in degrees on a day of the year. */
export function dayLength(lat: number, day: number): number {
  const phi = lat * RAD;
  const delta = declination(day) * RAD;
  const cosH = (Math.sin(HORIZON * RAD) - Math.sin(phi) * Math.sin(delta)) / (Math.cos(phi) * Math.cos(delta));
  if (cosH >= 1) return 0;
  if (cosH <= -1) return 24;
  return (2 * Math.acos(cosH)) / RAD / 15;
}
