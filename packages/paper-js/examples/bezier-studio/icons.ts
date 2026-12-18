// Toolbar icons: 20-unit inline SVG strings drawn with currentColor
const wrap = (body: string): string =>
  `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;

// Two circles overlapping in a lens between x=10 and the arcs at y=5.1 and y=14.9.
const A = '<circle cx="7.5" cy="10" r="5.5"/>';
const B = '<circle cx="12.5" cy="10" r="5.5"/>';
const LENS = 'M10 5.1A5.5 5.5 0 0 1 10 14.9A5.5 5.5 0 0 1 10 5.1z';
const CRESCENT = 'M10 5.1A5.5 5.5 0 1 0 10 14.9A5.5 5.5 0 0 1 10 5.1z';
const FILL = 'fill="currentColor" fill-opacity="0.35"';

export const ICONS = {
  select: wrap('<path d="M5 3l11 6.5-5 1.4-2.4 5.1z" fill="currentColor" fill-opacity="0.25"/>'),
  pen: wrap('<path d="M3.5 16.5l1.2-4.3L13 3.9l3.1 3.1-8.3 8.3z"/><path d="M11 6l3 3M3.5 16.5l3.6-3.6"/>'),
  star: wrap('<path d="M10 2.5l2.3 5 5.4.6-4 3.7 1.1 5.4L10 14.5l-4.8 2.7 1.1-5.4-4-3.7 5.4-.6z"/>'),
  circle: wrap('<circle cx="10" cy="10" r="6.8"/>'),
  round: wrap('<rect x="2.8" y="5" width="14.4" height="10" rx="3.2"/>'),
  hex: wrap('<path d="M10 2.6l6.4 3.7v7.4L10 17.4l-6.4-3.7V6.3z"/>'),
  unite: wrap(`${A.replace('/>', ` ${FILL}/>`)}${B.replace('/>', ` ${FILL}/>`)}`),
  subtract: wrap(`<path d="${CRESCENT}" ${FILL}/>${A}<circle cx="12.5" cy="10" r="5.5" stroke-dasharray="2 2.2"/>`),
  intersect: wrap(`${A}${B}<path d="${LENS}" ${FILL}/>`),
  exclude: wrap(
    `<path fill-rule="evenodd" ${FILL} d="M2 10a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0zM7 10a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0z"/>`,
  ),
  divide: wrap(`${A}${B}<path d="${LENS}"/>`),
  smooth: wrap('<path d="M2.5 13.5C5 4.5 8.5 4.5 10 10s5 6.5 7.5-3"/>'),
  simplify: wrap('<path d="M2.5 14l2.2-4 2 3 2.3-6 2.1 5 2.1-3.2 1.7 2 2.6-5"/>'),
  trash: wrap('<path d="M3.5 5.8h13M8 5.8V3.8h4v2M5.3 5.8l.9 10.4h7.6l.9-10.4M8.4 9v4.5M11.6 9v4.5"/>'),
  undo: wrap('<path d="M7.5 3.8L3.3 8l4.2 4.2M3.8 8h8.2a4.2 4.2 0 0 1 0 8.4H8"/>'),
  redo: wrap('<path d="M12.5 3.8L16.7 8l-4.2 4.2M16.2 8H8a4.2 4.2 0 0 0 0 8.4h4"/>'),
  save: wrap('<path d="M10 3v9M6.4 8.6L10 12.2l3.6-3.6M3.8 14v2.6h12.4V14"/>'),
  done: wrap('<path d="M4 10.5l4 4 8-9"/>'),
} as const;

export type IconName = keyof typeof ICONS;
