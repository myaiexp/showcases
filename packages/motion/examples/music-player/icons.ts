// Inline SVG icons (24 x 24) and the two play/pause shapes that morph into each other
// Both shapes hold the same commands in the same order, so Motion can interpolate `d`.
export const PLAY = 'M8 5 L8 19 L13 16.2 L13 7.8 Z M13 7.8 L13 16.2 L19.5 12 L19.5 12 Z';
export const PAUSE = 'M7 5 L7 19 L10.5 19 L10.5 5 Z M13.5 5 L13.5 19 L17 19 L17 5 Z';

const stroke = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';

export const ICONS = {
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 5h2.2v14H6z M19.5 5.6v12.8L9.6 12z"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.8 5h2.2v14h-2.2z M4.5 5.6v12.8L14.4 12z"/></svg>',
  down: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M5.5 9.5l6.5 6.5 6.5-6.5"/></svg>`,
  list: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M4 6.5h16M4 12h16M4 17.5h9"/></svg>`,
  grip: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M6 8h12M6 12h12M6 16h12"/></svg>`,
  shuffle: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M4 7h3.5c5 0 5 10 10 10H20M4 17h3.5c1.6 0 2.7-.9 3.5-2M13 9c.8-1.2 1.9-2 3.5-2H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${PLAY}"/></svg>`,
} as const;
