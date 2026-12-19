// Halftone press: pure state-to-code builders (poster art, screens, inks, layout) with no DOM

export interface InkSet {
  id: string;
  label: string;
  paper: string;
  /** Plate 1 and 2 are the colour inks, plate 3 is the key plate that carries the type. */
  inks: readonly [string, string, string];
}

export const INK_SETS: readonly InkSet[] = [
  { id: 'riso', label: 'Fluoro pink', paper: '#f3ecdc', inks: ['#ff5c8a', '#ffd23f', '#22379a'] },
  { id: 'harbour', label: 'Harbour', paper: '#efe6d0', inks: ['#e8442e', '#2fb5a8', '#1b1f3a'] },
  { id: 'acid', label: 'Acid', paper: '#f4f1e6', inks: ['#ff7a00', '#19c3a0', '#5a1fb0'] },
  { id: 'news', label: 'Newsprint', paper: '#e4dfd0', inks: ['#e83a30', '#2a7de1', '#151515'] },
];

/** Dots across the poster's shorter side. */
export const SCREENS = [
  { id: 'coarse', label: 'Coarse', dots: 40 },
  { id: 'medium', label: 'Medium', dots: 64 },
  { id: 'fine', label: 'Fine', dots: 96 },
] as const;

/** How far a plate may slip, as a fraction of the poster's shorter side. */
export const MISREG = [
  { id: 'tight', label: 'Locked in', slip: 0 },
  { id: 'loose', label: 'Loose', slip: 0.006 },
  { id: 'drunk', label: 'Sloppy', slip: 0.016 },
] as const;

/** Screen angles in degrees: pink 15, second ink 75, key plate 45. */
export const ANGLES = [15, 75, 45] as const;
/** Each plate slips in its own direction (unit-ish vectors times `slip`; pos.y is up). */
export const SLIPS = [
  [-1, 0.55],
  [0.8, 0.9],
  [0.3, -1],
] as const;

export interface PressState {
  ink: number;
  screen: number;
  misreg: number;
  /** Light position in the poster, 0–1 from the left and 0–1 from the bottom (uv). */
  light: readonly [number, number];
  /** Poster size in CSS px. */
  w: number;
  h: number;
}

export const POSTER_ASPECT = 3 / 4;

const f = (n: number): string => (Math.round(n * 10000) / 10000).toString();

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/**
 * The source art, drawn in channels: red is the density of plate 1, green of plate 2, blue of
 * the key plate. Black is bare paper, so a knockout is painted black.
 */
export function posterSvg(): string {
  const sky = 'fill="url(#sky)"';
  const bars = [112, 124, 136, 148, 160, 172, 184, 196, 208]
    .map((y, i) => `<rect x="30" y="${y}" width="240" height="${2 + i * 0.9}" ${sky}/>`)
    .join('');
  const type = 'font-family="Impact, Arial Black, Haettenschweiler, sans-serif" font-weight="900"';
  const waves = [
    { y: 345, c: 'rgb(0,70,70)' },
    { y: 354, c: 'rgb(0,30,170)' },
    { y: 363, c: 'rgb(0,0,255)' },
  ]
    .map(
      ({ y, c }) =>
        `<path d="M0 ${y} Q 25 ${y - 9} 50 ${y} T 100 ${y} T 150 ${y} T 200 ${y} T 250 ${y} T 300 ${y} V 400 H 0 Z" fill="${c}"/>`,
    )
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">` +
    `<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="360">` +
    `<stop offset="0" stop-color="rgb(0,235,0)"/><stop offset="1" stop-color="rgb(0,45,0)"/></linearGradient></defs>` +
    `<rect width="300" height="400" ${sky}/>` +
    `<circle cx="150" cy="158" r="104" fill="rgb(255,175,0)"/>${bars}` +
    `<text x="150" y="38" text-anchor="middle" font-size="25" letter-spacing="3" font-family="Arial, sans-serif" font-weight="700" fill="rgb(0,0,255)" textLength="262" lengthAdjust="spacing">ONE NIGHT ONLY</text>` +
    `<text x="26" y="248" font-size="104" ${type} fill="rgb(0,0,255)" textLength="248" lengthAdjust="spacingAndGlyphs">LOW</text>` +
    `<text x="26" y="334" font-size="104" ${type} fill="rgb(0,0,255)" textLength="248" lengthAdjust="spacingAndGlyphs">TIDE</text>` +
    waves +
    `<rect y="371" width="300" height="29" fill="rgb(0,0,0)"/>` +
    `<text x="150" y="393" text-anchor="middle" font-size="23" letter-spacing="0" font-family="Arial, sans-serif" font-weight="700" fill="rgb(0,0,255)" textLength="272" lengthAdjust="spacingAndGlyphs">13 DEC / HARBOUR HALL</text>` +
    `</svg>`
  );
}

/** One plate: rotated dot screen, dot radius from the sampled channel, multiplied onto `col`. */
function plate(k: number, state: PressState, set: InkSet): string {
  const a = ((ANGLES[k] ?? 0) * Math.PI) / 180;
  const s = Math.min(state.w, state.h);
  // The key plate runs a finer screen, as real presses do, so the type stays legible.
  const n = Math.round((SCREENS[state.screen] ?? SCREENS[1]).dots * (k === 2 ? 1.5 : 1));
  const slip = (MISREG[state.misreg] ?? MISREG[0]).slip;
  const [sx, sy] = SLIPS[k] ?? [0, 0];
  const ch = ['x', 'y', 'z'][k];
  // Plates 1 and 2 give way where the light falls; the key plate also deepens away from it.
  const dens =
    k < 2
      ? `clamp(tx${k}.${ch} * (1.18 - .62 * lit${k}), 0, 1)`
      : `clamp(max(tx${k}.${ch} * (1 - .2 * lit${k}), .48 * smoothstep(.04, .09, u${k}.y) * pow(clamp(1.35 * length(u${k} - gl), 0, 1), 2)), 0, 1)`;
  return `
    q${k}: pos - vec2(${f(sx * slip)}, ${f(sy * slip)});
    p${k}: rot(q${k}, ${f(a)}) * ${n};
    c${k}: floor(p${k} + .5);
    u${k}: rot(c${k} / ${n}, ${f(-a)}) * vec2(${f(s / state.w)}, ${f(s / state.h)}) + .5;
    tx${k}: texture(texture0, u${k});
    lit${k}: exp(-6 * dot(u${k} - gl, u${k} - gl));
    dens${k}: ${dens};
    r${k}: .74 * sqrt(dens${k});
    d${k}: length(p${k} - c${k}) - r${k};
    cov${k}: shape(d${k} / ${n}) * (.84 + .16 * rand(floor(pos * ${f(s * 0.45)}), ${k + 1})) * (1 - .5 * step(.965, rand(floor(pos * ${f(s * 0.9)}), ${k + 7})));
    col: col * mix(vec3(1), ${set.inks[k]}, .93 * cov${k});
  `;
}

/** The whole press as one doodle: a `@pattern` that reads the poster texture through three screens. */
export function pressCode(state: PressState): string {
  const set = INK_SETS[state.ink] ?? INK_SETS[0]!;
  const s = Math.min(state.w, state.h);
  return `
    @grid: 1 / 100%;
    @content: @pattern(
      texture0 {
        @grid: 1 / 100%;
        background: @svg(${posterSvg()}) center / 100% 100% no-repeat;
      }
      gl: vec2(${f(state.light[0])}, ${f(state.light[1])});
      col: ${set.paper};
      ${plate(0, state, set)}
      ${plate(1, state, set)}
      ${plate(2, state, set)}
      col: col * (.95 + .05 * rand(floor(pos * ${f(s * 0.8)}), 20));
      fill: col;
    );
  `;
}

export interface Layout {
  poster: { x: number; y: number; w: number; h: number };
  /** The control panel sits beside the poster (wide) or under it (narrow). */
  side: boolean;
}

/** Fits a 3:4 poster in a stage, leaving room for the controls in the full view. */
export function layout(w: number, h: number, preview: boolean): Layout {
  if (preview) return { poster: fit(0, 0, w, h, 10), side: false };
  if (w >= 760) {
    const panel = 300;
    return { poster: fit(0, 0, w - panel, h, 22), side: true };
  }
  const bar = w < 480 ? 250 : 150;
  return { poster: fit(0, 0, w, Math.max(200, h - bar), 14), side: false };
}

function fit(x0: number, y0: number, w: number, h: number, pad: number): Layout['poster'] {
  const aw = Math.max(80, w - pad * 2);
  const ah = Math.max(100, h - pad * 2);
  const pw = Math.floor(Math.min(aw, ah * POSTER_ASPECT));
  const ph = Math.floor(pw / POSTER_ASPECT);
  return { x: Math.round(x0 + (w - pw) / 2), y: Math.round(y0 + (h - ph) / 2), w: pw, h: ph };
}

/** Light positions the card drifts through. */
export const CARD_LIGHTS: readonly (readonly [number, number])[] = [
  [0.28, 0.72],
  [0.72, 0.66],
  [0.5, 0.32],
  [0.2, 0.28],
  [0.78, 0.3],
];

/** The (ink set, light, misregistration) the card shows at step `n`. */
export function cardStep(n: number): { ink: number; light: readonly [number, number]; misreg: number } {
  return {
    ink: n % INK_SETS.length,
    light: CARD_LIGHTS[(n * 2) % CARD_LIGHTS.length] ?? [0.5, 0.5],
    misreg: n % 3 === 2 ? 1 : n % 3 === 1 ? 2 : 0,
  };
}

/** A pointer position inside the poster box, as a light position in uv (origin bottom-left). */
export function lightFromPointer(px: number, py: number, box: { left: number; top: number; width: number; height: number }): [number, number] {
  return [clamp01((px - box.left) / box.width), clamp01(1 - (py - box.top) / box.height)];
}
