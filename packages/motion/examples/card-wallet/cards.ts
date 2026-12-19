// Card faces and backs drawn in code from each card's seed
import type { CardDef } from './data.ts';

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number): string => n.toFixed(1);

/** Generated artwork in a 160 x 100 box: a two-hue gradient and one of three patterns, chosen by the seed. */
export function cardArt(seed: number): string {
  const r = rng(seed * 977 + 13);
  const hue = Math.floor(r() * 360);
  const hue2 = (hue + 40 + Math.floor(r() * 70)) % 360;
  const id = `cw-g${seed}`;
  const light = (a: number): string => `hsla(${hue2} 90% 80% / ${a})`;
  const dark = (a: number): string => `hsla(${hue} 60% 12% / ${a})`;
  let shapes = '';
  const kind = seed % 3;
  if (kind === 0) {
    // Concentric rings around a corner.
    const cx = r() < 0.5 ? 8 : 152;
    const cy = 8 + r() * 30;
    for (let i = 0; i < 9; i++) shapes += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${14 + i * 13}" fill="none" stroke="${light(0.28 - i * 0.025)}" stroke-width="${f(1 + r() * 2.4)}"/>`;
  } else if (kind === 1) {
    // Slanted bands.
    for (let i = 0; i < 7; i++) {
      const x = -40 + i * 28 + r() * 10;
      const w = 6 + r() * 20;
      shapes += `<polygon points="${f(x)},100 ${f(x + w)},100 ${f(x + w + 52)},0 ${f(x + 52)},0" fill="${i % 2 ? light(0.18) : dark(0.22)}"/>`;
    }
  } else {
    // A drift of dots.
    for (let i = 0; i < 26; i++) shapes += `<circle cx="${f(r() * 160)}" cy="${f(r() * 100)}" r="${f(2 + r() * 11)}" fill="${i % 3 ? light(0.1 + r() * 0.2) : dark(0.16)}"/>`;
  }
  return `<svg class="cw-art" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 38%)"/><stop offset="1" stop-color="hsl(${hue2} 75% 28%)"/></linearGradient></defs>
    <rect width="160" height="100" fill="url(#${id})"/>${shapes}</svg>`;
}

const FLIP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4h-4"/></svg>';

/** The masked number: only the last four digits are real. */
const masked = (c: CardDef): string => `\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 ${c.last4}`;

/** Both faces of a card, front first. Glare and shade sit on each so the card reads the same flipped. */
export function faces(c: CardDef): string {
  return `
    <div class="cw-face cw-front">${cardArt(c.seed)}
      <span class="cw-bank">${c.bank}</span>
      <button class="cw-flipbtn" type="button" tabindex="-1" aria-label="Flip ${c.bank} card over">${FLIP_ICON}</button>
      <i class="cw-chip"></i>
      <span class="cw-num">${masked(c)}</span>
      <span class="cw-who"><b>${c.holder}</b><small>${c.product} &middot; ${c.expiry}</small></span>
      <span class="cw-meta"><b>${c.bank} &middot; ${c.last4}</b><i class="cw-net"><u></u><u></u></i></span>
      <div class="cw-glare"></div><div class="cw-shade"></div>
    </div>
    <div class="cw-face cw-back">${cardArt(c.seed + 100)}
      <i class="cw-stripe"></i>
      <span class="cw-sign"><em>Authorised signature</em><b>\u2022\u2022\u2022</b></span>
      <button class="cw-flipbtn" type="button" tabindex="-1" aria-label="Flip ${c.bank} card back">${FLIP_ICON}</button>
      <span class="cw-fine">Issued by ${c.bank}. A made-up card for a demo; the digits are invented.</span>
      <i class="cw-holo"></i>
      <div class="cw-glare"></div><div class="cw-shade"></div>
    </div>`;
}
