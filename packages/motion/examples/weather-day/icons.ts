// Small inline SVG weather glyphs: sun, moon, clouds, rain, and the refresh arrow

const SVG = (body: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const CLOUD = '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.4 4.3 4.3 0 0 0 7 18z"/>';
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>';

export const ICONS = {
  clear: SVG(SUN),
  night: SVG('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
  partly: SVG('<circle cx="9" cy="9" r="3.2"/><path d="M9 2.5v1.3M3 9h1.3M4.9 4.9l.9.9M13.1 4.9l-.9.9"/><path d="M9 19h9a3.6 3.6 0 0 0 .5-7.2A5 5 0 0 0 9.3 11.2 3.9 3.9 0 0 0 9 19z"/>'),
  partlyNight: SVG('<path d="M12 4.2A4.6 4.6 0 0 0 7.5 10 4.6 4.6 0 0 0 12 11.4"/><path d="M9 19h9a3.6 3.6 0 0 0 .5-7.2A5 5 0 0 0 9.3 11.2 3.9 3.9 0 0 0 9 19z"/>'),
  cloudy: SVG(CLOUD),
  rain: SVG(`${CLOUD}<path d="M8 20.5l-.8 1.5M12 20.5l-.8 1.5M16 20.5l-.8 1.5"/>`),
  refresh: SVG('<path d="M20 11a8 8 0 0 0-14.3-4.4L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.4L20 15.5M20 20v-4.5h-4.5"/>'),
} as const;

export type IconName = keyof typeof ICONS;

/** The glyph for a condition, in its night form when the sun is down. */
export function iconFor(condition: 'clear' | 'partly' | 'cloudy' | 'rain', night: boolean): string {
  if (condition === 'clear') return night ? ICONS.night : ICONS.clear;
  if (condition === 'partly') return night ? ICONS.partlyNight : ICONS.partly;
  return ICONS[condition];
}
