// Tile showroom: glaze collections, layouts and the state-to-doodle-code builder

export interface Glaze {
  id: string;
  label: string;
  /** The body glazes of a collection, one per tile at random. */
  tiles: readonly string[];
  /** Second family, for the second kind of tile in a layout (thick rhombs, down triangles). */
  alt: readonly string[];
  /** Small corner pieces between stars and octagons. */
  accent: readonly string[];
  grout: string;
  /** Warm or cool tint of the lamp over this floor. */
  lamp: string;
}

export const GLAZES: readonly Glaze[] = [
  {
    id: 'zellige',
    label: 'Zellige',
    tiles: ['#0e5a47', '#17775e', '#2a9577', '#0b4338', '#3aa88a'],
    alt: ['#e9e1c6', '#d8cfae', '#f2ecd6'],
    accent: ['#c9a24a', '#e0bf6c'],
    grout: '#cdc3a3',
    lamp: '#fff1c9',
  },
  {
    id: 'terracotta',
    label: 'Terracotta',
    tiles: ['#b4522d', '#c8683b', '#9a4223', '#d98859', '#7e3420'],
    alt: ['#e9c9a2', '#dcb284', '#f0d9b8'],
    accent: ['#4a2a1d', '#6a3a26'],
    grout: '#3a2217',
    lamp: '#ffd9a8',
  },
  {
    id: 'delft',
    label: 'Delft blue',
    tiles: ['#1c3f8f', '#2b57b3', '#12296a', '#4d78cc', '#1a49a0'],
    alt: ['#f1f3f6', '#e1e7f1', '#cfd9ea'],
    accent: ['#8fb0e6', '#a9c3ee'],
    grout: '#b9c6df',
    lamp: '#f2f6ff',
  },
  {
    id: 'encaustic',
    label: 'Encaustic',
    tiles: ['#1d1c1a', '#2b2926', '#3b3935', '#171614', '#4a4741'],
    alt: ['#efe9db', '#e2dac6', '#f6f1e4'],
    accent: ['#8c8576', '#a49c8a'],
    grout: '#7b7568',
    lamp: '#fff4dc',
  },
  {
    id: 'majolica',
    label: 'Majolica',
    tiles: ['#c9962b', '#1f7a8c', '#a63d2f', '#2f4b7c', '#5b8a4a'],
    alt: ['#f1e6c8', '#e8dab0', '#f6eed6'],
    accent: ['#1b2a4a', '#2b1f2e'],
    grout: '#e9dfc4',
    lamp: '#fff0cc',
  },
];

export type LayoutId = 'hex' | 'cairo' | 'penrose' | 'flags' | 'hankin' | 'rounded';

export interface Layout {
  id: LayoutId;
  label: string;
  /** Area of one piece, in squares of the target tile size. */
  per: number;
  /** The @tile call (without the closing paren) for a given gap and the piece size. */
  call: (gap: number, unit: number) => string;
  /** How many colour families the layout uses: 1 body, 2 plus alt, 3 plus accent. */
  families: 1 | 2 | 3;
  /** The glaze colour expression for this layout's tile kinds. */
  fill: (g: Glaze) => string;
}

const list = (xs: readonly string[]): string => xs.join(', ');
const body = (g: Glaze): string => `@p(${list(g.tiles)})`;
const alt = (g: Glaze): string => `@p(${list(g.alt)})`;
const accent = (g: Glaze): string => `@p(${list(g.accent)})`;
const n3 = (x: number): string => String(Math.round(x * 1000) / 1000);

export const LAYOUTS: readonly Layout[] = [
  {
    id: 'hex',
    families: 1,
    label: 'Hexagon',
    per: 0.9,
    call: (gap) => `@tile.hex(gap: ${n3(gap)})`,
    fill: body,
  },
  {
    id: 'cairo',
    families: 1,
    label: 'Cairo',
    per: 0.34,
    call: (gap) => `@tile.grid(op: g; gap: ${n3(gap)})`,
    fill: body,
  },
  {
    id: 'penrose',
    families: 2,
    label: 'Penrose',
    per: 0.5,
    call: (gap) => `@tile.penrose(gap: ${n3(gap)})`,
    fill: (g) => `@match(@tile.k == 1, ${body(g)}, ${alt(g)})`,
  },
  {
    id: 'flags',
    families: 2,
    label: 'Flagstone',
    per: 1.2,
    call: (gap, unit) => `@tile.voronoi(relax: 3; round: ${n3(unit * 0.004)}; gap: ${n3(gap)})`,
    fill: (g) => `@match(@tile.k == 5, ${alt(g)}, ${body(g)})`,
  },
  {
    id: 'hankin',
    families: 3,
    label: 'Star',
    per: 0.3,
    call: (gap) => `@tile.grid(op: t; star: 67.5; gap: ${n3(gap)})`,
    fill: (g) => `@match(@tile.k == 1, ${body(g)}, @tile.k == 2, ${alt(g)}, ${accent(g)})`,
  },
  {
    id: 'rounded',
    families: 2,
    label: 'Rounded',
    per: 1,
    call: (gap, unit) => `@tile.grid(round: ${n3(unit * 0.0035)}; gap: ${n3(gap)})`,
    fill: (g) => `@match(@tile.k == 1, ${body(g)}, ${alt(g)})`,
  },
];

export interface Floor {
  /** Floor size in CSS px (the perspective plane before it is tilted). */
  width: number;
  height: number;
}

export interface ShowroomState {
  layout: LayoutId;
  glaze: string;
  /** Grout width as a fraction of one tile, 0 to .3. */
  grout: number;
  seed: number;
}

export const GROUT_MAX = 0.3;

export const layoutOf = (id: string): Layout => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0]!;
export const glazeOf = (id: string): Glaze => GLAZES.find((g) => g.id === id) ?? GLAZES[0]!;

/** Target tile edge on the floor, in px, for a stage of this width. */
export const targetTile = (stageWidth: number): number => Math.max(40, Math.min(72, stageWidth / 11));

/** Pieces to cut the floor into: area over piece area, bounded so the cell count stays small. */
export function tileCount(layout: Layout, floor: Floor, stageWidth: number, cap: number): number {
  const t = targetTile(stageWidth);
  const n = Math.round((floor.width * floor.height) / (t * t * layout.per));
  return Math.max(12, Math.min(cap, n));
}

/** The size of one piece's edge as a percentage of the floor's width. */
export function unitPercent(count: number, floor: Floor): number {
  return (Math.sqrt((floor.width * floor.height) / count) / floor.width) * 100;
}

/** The whole doodle source for a state. */
export function buildCode(state: ShowroomState, floor: Floor, stageWidth: number, cap: number): string {
  const layout = layoutOf(state.layout);
  const glaze = glazeOf(state.glaze);
  const n = tileCount(layout, floor, stageWidth, cap);
  const unit = unitPercent(n, floor);
  const gap = state.grout * unit * 0.9;
  const sheen = Math.round(Math.sqrt((floor.width * floor.height) / n) * 0.7);
  return `
    @use: spring;
    @grid: ${n}x1 / ${Math.round(floor.width)}px ${Math.round(floor.height)}px / ${glaze.grout};
    background-color: oklch(from ${layout.fill(glaze)} calc(l + @r(-.055, .055)) c h);
    background-image: radial-gradient(${sheen}px ${sheen}px at @tile.xy,
      rgb(255 255 255 / .17), rgb(255 255 255 / 0) 70%);
    clip-path: ${layout.call(gap, unit)};
    transition: background-color 1s @spring(.28), scale 1s @spring(.5);
  `;
}

/** A fresh glaze for a tapped tile: a body colour with its own lightness wobble, as CSS. */
export function reglaze(glaze: Glaze, rand: () => number, families: 1 | 2 | 3 = 3): string {
  const pool =
    families === 1 || rand() < 0.75 ? glaze.tiles : families === 2 || rand() < 0.6 ? glaze.alt : glaze.accent;
  const base = pool[Math.floor(rand() * pool.length)]!;
  const wobble = Math.round((rand() * 0.11 - 0.055) * 1000) / 1000;
  return `oklch(from ${base} calc(l + ${wobble}) c h)`;
}

/** A small seeded random generator (mulberry32), so a floor and its taps replay. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The 3D plane for a stage: wide enough to fill the frame, and deep enough that its far edge sits above it. */
export function floorSize(stageWidth: number, stageHeight: number): Floor {
  const width = Math.round(Math.max(stageWidth * 2.4, stageHeight * 2.6));
  let floor: Floor = { width, height: Math.round(width * 0.78) };
  for (let ratio = 0.78; ratio <= 1.6; ratio += 0.05) {
    floor = { width, height: Math.round(width * ratio) };
    if (horizonY(stageWidth, stageHeight, floor, stageHeight * 0.98) <= stageHeight * 0.04) break;
  }
  return floor;
}

export const TILT = 66;

/** Perspective distance and vanishing height for a stage. */
export function camera(stageWidth: number, stageHeight: number): { distance: number; originY: number } {
  return { distance: Math.round(Math.max(stageWidth * 0.7, stageHeight * 0.9)), originY: Math.round(stageHeight * -0.25) };
}

/** Screen y of the floor's far edge when the floor's centre sits at `centerY` and tilts by TILT. */
export function horizonY(stageWidth: number, stageHeight: number, floor: Floor, centerY: number): number {
  const { distance, originY } = camera(stageWidth, stageHeight);
  const rad = (TILT * Math.PI) / 180;
  const half = floor.height / 2;
  const raw = centerY - half * Math.cos(rad);
  return originY + ((raw - originY) * distance) / (distance + half * Math.sin(rad));
}
