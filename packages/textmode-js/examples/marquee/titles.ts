// Invented film titles for the marquee's autopilot, and showtime lines that fit a given width
import { plainCols } from './bulb-font.ts';

export const TITLES = [
  'NIGHT TRAIN TO LISBON BAY',
  'THE LAST REEL',
  'MIDNIGHT IN MARSEILLE',
  'GOLDEN HOUR',
  'A QUIET HEIST',
  'LANTERN STREET',
  'THE VELVET HOUR',
  'SUNDAY AT THE PALACE',
  'FIREFLY',
];

export const HEAD = 'NOW SHOWING';

const hashOf = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

/** A showtimes line for a title, the longest of three wordings that fits `maxCols` in the small font. */
export function showtimes(title: string, maxCols: number): string {
  const h = Math.abs(hashOf(title));
  const a = 5 + (h % 3);
  const b = 8 + ((h >> 3) % 2);
  const pad = (n: number): string => String(n).padStart(2, '0');
  const times = `${a}.${pad(15 + ((h >> 5) % 3) * 15)}  ${b}.${pad(((h >> 7) % 4) * 15)}  11.${pad(30 + ((h >> 9) % 2) * 15)}`;
  const options = [`SHOWS ${times}`, times, `${b}.${pad(((h >> 7) % 4) * 15)} LATE`, 'LATE SHOW'];
  return options.find((o) => plainCols(o) <= maxCols) ?? options[options.length - 1]!;
}
