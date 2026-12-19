// The watch's 37 apps: names, hues and SVG glyphs (24x24, drawn with strokes)

/** Glyph markup by name. Strokes only; the bubble sets stroke colour and width in CSS. */
export const GLYPHS: Record<string, string> = {
  rings: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.500V9.500M9.500 3h5"/>',
  weather: '<circle cx="8.500" cy="8.500" r="3"/><path d="M8.500 2.500V4M2.500 8.500H4M4.300 4.300l1 1M12.700 4.300l-1 1"/><path d="M8 20h9a3.500 3.500 0 0 0 .4-7 5 5 0 0 0-9.500 1A3 3 0 0 0 8 20z"/>',
  heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.600 4.200 4.200 0 0 1 19.500 10C19.500 15.400 12 20 12 20z"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  chat: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>',
  phone: '<path d="M6.500 4l3 1 1 4-2 1.500a11 11 0 0 0 5 5L15 13.500l4 1 1 3c-.5 2-2.500 2.800-4.500 2.400C9.500 19 5 14.500 4 8.500 3.600 6.500 4.500 4.500 6.500 4z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.500 7.500L12 13.500l8.500-6"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2.500"/><circle cx="12" cy="13.500" r="3.500"/><path d="M9 7l1.500-3h3L15 7"/>',
  pin: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.300"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.500 2h-15z"/><path d="M10 21.500h4"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.500"/><path d="M3 10h18"/><circle cx="16.500" cy="14.500" r="1"/>',
  calendar: '<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  note: '<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M8.500 9h7M8.500 13h7M8.500 17h4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/>',
  bolt: '<path d="M13 3L5.500 14H11l-1 7 8.500-11.500H13z"/>',
  moon: '<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z"/>',
  drop: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
  flame: '<path d="M12 21a6 6 0 0 0 6-6c0-4-3.500-6-4.500-11-2.500 2-3 4.500-3 6.500C9 9 8 8.500 8 8.500 6.500 10.500 6 12.500 6 15a6 6 0 0 0 6 6z"/>',
  star: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',
  lock: '<rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',
  book: '<path d="M4 5.500C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1v13c-3-1.500-6-1-8 1-2-2-5-2.500-8-1z"/><path d="M12 6.500v13"/>',
  cart: '<path d="M3 4h2.500l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.300"/><circle cx="17" cy="19" r="1.300"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200"/>',
  wave: '<path d="M2.500 12c2-5 3.500-5 5 0s3 5 5 0 3.500-5 5 0 2 5 3 3"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  pencil: '<path d="M4 20l1-4.500L16 4.500a2 2 0 0 1 3 0l.5.500a2 2 0 0 1 0 3L8.500 19z"/>',
  flag: '<path d="M5.500 21V4M5.500 5h12l-2.500 4 2.500 4h-12"/>',
  leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l8-8"/>',
  shoe: '<path d="M3 17V9l4 1.500c1.500 2 3.500 2.500 6 2.500l7 2.500V17z"/><path d="M3 17h17"/>',
  snow: '<path d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9"/>',
};

export interface App {
  name: string;
  glyph: string;
  /** HSL hue of the bubble. */
  hue: number;
}

/** Cell order: index 0 is the centre, 1 to 6 the first ring from the east. Activity, Timer and Weather open. */
export const APPS: readonly App[] = [
  { name: 'Activity', glyph: 'rings', hue: 350 },
  { name: 'Timer', glyph: 'timer', hue: 32 },
  { name: 'Pulse', glyph: 'heart', hue: 340 },
  { name: 'Notes', glyph: 'note', hue: 48 },
  { name: 'Weather', glyph: 'weather', hue: 205 },
  { name: 'Tunes', glyph: 'music', hue: 280 },
  { name: 'Chat', glyph: 'chat', hue: 140 },
  { name: 'Calls', glyph: 'phone', hue: 150 },
  { name: 'Post', glyph: 'mail', hue: 215 },
  { name: 'Lens', glyph: 'camera', hue: 260 },
  { name: 'Places', glyph: 'pin', hue: 10 },
  { name: 'Compass', glyph: 'compass', hue: 190 },
  { name: 'Clock', glyph: 'clock', hue: 0 },
  { name: 'Alerts', glyph: 'bell', hue: 25 },
  { name: 'Wallet', glyph: 'wallet', hue: 165 },
  { name: 'Agenda', glyph: 'calendar', hue: 355 },
  { name: 'Podcasts', glyph: 'mic', hue: 300 },
  { name: 'Remote', glyph: 'play', hue: 225 },
  { name: 'Charge', glyph: 'bolt', hue: 55 },
  { name: 'Sleep', glyph: 'moon', hue: 245 },
  { name: 'Water', glyph: 'drop', hue: 195 },
  { name: 'Burn', glyph: 'flame', hue: 18 },
  { name: 'Favorites', glyph: 'star', hue: 42 },
  { name: 'Vault', glyph: 'lock', hue: 120 },
  { name: 'Atlas', glyph: 'globe', hue: 175 },
  { name: 'Reader', glyph: 'book', hue: 30 },
  { name: 'Shop', glyph: 'cart', hue: 330 },
  { name: 'Settings', glyph: 'gear', hue: 215 },
  { name: 'Goals', glyph: 'target', hue: 5 },
  { name: 'Sound', glyph: 'wave', hue: 270 },
  { name: 'Focus', glyph: 'eye', hue: 235 },
  { name: 'Sketch', glyph: 'pencil', hue: 60 },
  { name: 'Race', glyph: 'flag', hue: 100 },
  { name: 'Garden', glyph: 'leaf', hue: 130 },
  { name: 'Run', glyph: 'shoe', hue: 15 },
  { name: 'Frost', glyph: 'snow', hue: 200 },
  { name: 'Trails', glyph: 'compass', hue: 90 },
];

/** An SVG for a glyph. */
export function glyphSvg(name: string): string {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[name] ?? ''}</svg>`;
}
