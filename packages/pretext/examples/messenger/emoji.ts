// Custom emoji: small SVG icons drawn in code, keyed by their :code:
const svg = (body: string): string =>
  `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ring = (c: string): string => `<circle cx="12" cy="12" r="11" fill="${c}"/>`;
const line = (d: string, c = '#fff', w = 2): string => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;

export const EMOJI: Record<string, string> = {
  anchor: svg(
    ring('#1f6f8b') + line('M12 6v13M8.5 10h7M6 14c0 3 3 5 6 5s6-2 6-5') + '<circle cx="12" cy="5" r="1.8" stroke="#fff" stroke-width="1.6"/>',
  ),
  wave: svg(
    ring('#2a9d8f') + line('M3.5 10c2-2.5 3.5-2.5 5.5 0s3.5 2.5 5.5 0 3.5-2.5 5.5 0') + line('M3.5 15c2-2.5 3.5-2.5 5.5 0s3.5 2.5 5.5 0 3.5-2.5 5.5 0', '#d9f2ee'),
  ),
  sun: svg(
    ring('#f4a261') +
      '<circle cx="12" cy="12" r="4" fill="#fff3c4"/>' +
      line('M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4', '#fff3c4', 1.5),
  ),
  knot: svg(
    ring('#8d6e4a') + line('M6 9c4-5 8 5 12 0M6 15c4-5 8 5 12 0', '#f6e7cb') + line('M8 7c-3 3 2 7 8 10', '#f6e7cb', 1.5),
  ),
  fish: svg(
    ring('#e76f51') +
      '<path d="M5 12c3-4 8-4 11 0-3 4-8 4-11 0zM16 12l4-3v6z" fill="#fff" stroke="#fff" stroke-width="1"/><circle cx="9.5" cy="11" r="1" fill="#e76f51"/>',
  ),
  compass: svg(
    ring('#264653') + '<circle cx="12" cy="12" r="7.5" stroke="#9ad1d4" stroke-width="1.4"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="#fff" stroke="none"/>',
  ),
  sail: svg(ring('#457b9d') + '<path d="M11 4v13H5zM13 7c4 2 6 6 6 10h-6z" fill="#fff" stroke="none"/>' + line('M4 19h16', '#a8dadc', 1.8)),
  moon: svg(ring('#3d405b') + '<path d="M15 5a7.5 7.5 0 1 0 4 9 6 6 0 0 1-4-9z" fill="#f2cc8f" stroke="none"/>'),
};
