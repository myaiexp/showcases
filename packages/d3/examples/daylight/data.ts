// Authored copy and number formatting: the readouts and the sentence that explains the season at the pin
import * as d3 from 'd3';
import { dateOf, dayLength, declination } from './sun.ts';
import type { State } from './state.ts';

export const TITLE = 'Why we have seasons';
export const DECK = 'Earth’s axis leans 23.4° and keeps its direction all year. That lean, not our distance from the sun, sets how long the sun stays up.';
export const HINT = 'Drag to turn the globe, tap to move the pin';

const dateFormat = d3.utcFormat('%e %B');
const one = d3.format('.1f');
const two = d3.format('02d');

export const fmtDate = (day: number): string => dateFormat(dateOf(Math.floor(day), 12)).trim();

/** Hours as h:mm (a day length: 0:00 to 24:00). */
export function fmtHours(hours: number): string {
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
}

/** A clock face for an hour of the day, wrapping at 24: 09:05. */
export function fmtClock(hours: number): string {
  const minutes = Math.round(hours * 60) % 1440;
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
}

export const fmtLat = (lat: number): string => `${one(Math.abs(lat))}°${lat < 0 ? 'S' : 'N'}`;
export const fmtLon = (lon: number): string => `${one(Math.abs(lon))}°${lon < 0 ? 'W' : 'E'}`;

export interface Readout {
  date: string;
  utc: string;
  lat: string;
  lon: string;
  sunrise: string;
  sunset: string;
  length: string;
  say: string;
}

/** The sentence that says why the day is as long as it is at this latitude on this date. */
export function explain(lat: number, day: number): string {
  const length = dayLength(lat, day);
  const delta = declination(day);
  const pole = lat < 0 ? 'south' : 'north';
  if (length >= 24) return `Polar day: the ${pole} pole leans toward the sun, so at this latitude the sun never dips below the horizon.`;
  if (length <= 0) return `Polar night: this hemisphere leans away from the sun, so the sun never climbs above the horizon.`;
  if (Math.abs(delta) < 1.5) return `Near an equinox the sun is over the equator, so the day is about twelve hours here, as it is at almost every latitude.`;
  if (Math.abs(lat) < 6) return `This close to the equator the lean hardly matters: the day stays near twelve hours all year.`;
  const long = length > 12;
  return long
    ? `This hemisphere leans toward the sun, so the sun climbs high and spends more of each turn above the horizon: ${fmtHours(length)} of daylight.`
    : `This hemisphere leans away from the sun, so the sun stays low and sets early: only ${fmtHours(length)} of daylight.`;
}

export function readout(s: State): Readout {
  const length = dayLength(s.lat, s.day);
  const risen = length > 0 && length < 24;
  return {
    date: fmtDate(s.day),
    utc: `${fmtClock(s.hour)} UTC`,
    lat: fmtLat(s.lat),
    lon: fmtLon(s.lon),
    sunrise: risen ? fmtClock(12 - length / 2) : 'none',
    sunset: risen ? fmtClock(12 + length / 2) : 'none',
    length: fmtHours(length),
    say: explain(s.lat, s.day),
  };
}
