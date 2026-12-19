// Inline SVG glyphs (24 x 24, stroked in currentColor) for rooms, scenes, devices and the lock
const svg = (body: string, cls = ''): string =>
  `<svg class="sh-ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

export const ROOM_ICONS: Record<string, string> = {
  living: svg('<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 12a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3z"/><path d="M6 17v2M18 17v2"/>'),
  kitchen: svg('<path d="M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M3 10h18M9 10V7M15 10V7M12 4v3"/>'),
  bedroom: svg('<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>'),
  study: svg('<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M8 20h8M12 15v5"/>'),
};

export const SCENE_ICONS: Record<string, string> = {
  morning: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'),
  movie: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M8 5l-2 4M13 5l-2 4M18 5l-2 4"/>'),
  night: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
};

export const LAMP = svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>', 'sh-lamp');
export const BLINDS = svg('<path d="M4 4h16M5 4v13M19 4v13M5 8h14M5 11h14M5 14h14"/><path d="M12 14v6"/>');
export const FLAME = svg('<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.2.8 2 1.5 2.3C10 8 11 5 12 3z"/>');
export const SNOW = svg('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>');
export const EVEN = svg('<path d="M5 9h14M5 15h14"/>');

/** A padlock; the shackle (`.sh-sh`) is the part the lock value moves. */
export const LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path class="sh-sh" d="M8 11V8a4 4 0 0 1 8 0v3"/>', 'sh-lock');

export const MODE_ICONS = { heating: FLAME, cooling: SNOW, holding: EVEN } as const;
