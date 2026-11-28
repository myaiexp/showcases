// Pictures for Image characters as SVG data URLs, so nothing loads remotely
//
// An Image character's `graphic.image` takes a URL; the docs' own snippets pass base64 data
// URLs. These are drawn here instead, so cards and full views never fetch, and
// test/vstory-offline.test.ts fails any other URL in example code.

const svg = (w: number, h: number, body: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
  )}`;

export type IconName = 'chart' | 'pie' | 'globe' | 'star' | 'user' | 'coin' | 'leaf' | 'bolt' | 'drop' | 'flag';

const ICONS: Record<IconName, string> = {
  chart: '<rect x="12" y="52" width="14" height="36" rx="2"/><rect x="34" y="34" width="14" height="54" rx="2"/><rect x="56" y="20" width="14" height="68" rx="2"/><rect x="78" y="44" width="14" height="44" rx="2"/>',
  pie: '<path d="M50 50 L50 10 A40 40 0 1 1 15.4 70 Z"/><path d="M46 46 L11.4 66 A40 40 0 0 1 46 6 Z" opacity=".55"/>',
  globe: '<circle cx="50" cy="50" r="38" fill="none" stroke-width="6"/><ellipse cx="50" cy="50" rx="16" ry="38" fill="none" stroke-width="5"/><path d="M14 38h72M14 62h72" stroke-width="5"/>',
  star: '<path d="M50 8l12.4 25.1 27.7 4-20 19.5 4.7 27.6L50 71.2 25.2 84.2l4.7-27.6-20-19.5 27.7-4z"/>',
  user: '<circle cx="50" cy="34" r="18"/><path d="M16 90c0-20 15-32 34-32s34 12 34 32z"/>',
  coin: '<circle cx="50" cy="50" r="38"/><text x="50" y="66" font-size="44" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#fff">$</text>',
  leaf: '<path d="M18 82C18 40 46 14 88 12c-2 42-28 70-70 70z"/><path d="M18 82L64 36" stroke="#fff" stroke-width="4" fill="none"/>',
  bolt: '<path d="M58 6L18 56h26l-8 38 42-52H52z"/>',
  drop: '<path d="M50 8C36 30 22 46 22 62a28 28 0 0 0 56 0C78 46 64 30 50 8z"/>',
  flag: '<path d="M20 8v86" stroke-width="7"/><path d="M24 12h56l-12 18 12 18H24z"/>',
};

/** A square 100×100 icon in one colour. */
export function icon(name: IconName, color = '#3b82f6'): string {
  return svg(100, 100, `<g fill="${color}" stroke="${color}">${ICONS[name]}</g>`);
}

/** A round avatar: a coloured disc with initials. */
export function avatar(initials: string, color = '#6366f1'): string {
  return svg(
    100,
    100,
    `<circle cx="50" cy="50" r="50" fill="${color}"/><text x="50" y="63" font-size="36" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${initials}</text>`,
  );
}

/** A 320×200 landscape picture: sky gradient, sun, two hill ranges. `hue` shifts the palette. */
export function landscape(hue = 210): string {
  return svg(
    320,
    200,
    `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},70%,62%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},80%,85%)"/></linearGradient></defs>` +
      '<rect width="320" height="200" fill="url(#s)"/>' +
      `<circle cx="240" cy="70" r="28" fill="hsl(${(hue + 160) % 360},90%,70%)"/>` +
      `<path d="M0 140 Q70 80 150 130 T320 110 V200 H0z" fill="hsl(${(hue + 100) % 360},35%,45%)"/>` +
      `<path d="M0 170 Q90 120 180 160 T320 150 V200 H0z" fill="hsl(${(hue + 110) % 360},40%,30%)"/>`,
  );
}

/** A flat colour swatch with a label, for image grids and placeholders. */
export function tile(label: string, color: string, w = 160, h = 100): string {
  return svg(
    w,
    h,
    `<rect width="${w}" height="${h}" rx="10" fill="${color}"/><text x="${w / 2}" y="${h / 2 + 8}" font-size="22" font-family="sans-serif" font-weight="600" text-anchor="middle" fill="#fff">${label}</text>`,
  );
}
