// The three arrangements of the still life, and the light's path and limits
export type Kind = 'apple' | 'pear' | 'lemon' | 'jug' | 'cup';

export interface Item {
  kind: Kind;
  /** Centre x as a fraction of the width. */
  x: number;
  /** Depth on the table: 0 at the back edge, 1 at the front. */
  depth: number;
  /** Height as a fraction of the picture height. */
  h: number;
}

export interface Arrangement {
  name: string;
  items: Item[];
}

// Listed back to front so nearer things paint over farther ones.
export const ARRANGEMENTS: Arrangement[] = [
  {
    name: 'Morning',
    items: [
      { kind: 'jug', x: 0.3, depth: 0.15, h: 0.5 },
      { kind: 'cup', x: 0.72, depth: 0.25, h: 0.26 },
      { kind: 'pear', x: 0.5, depth: 0.7, h: 0.3 },
      { kind: 'apple', x: 0.64, depth: 0.85, h: 0.22 },
      { kind: 'lemon', x: 0.2, depth: 0.8, h: 0.15 },
    ],
  },
  {
    name: 'Pair',
    items: [
      { kind: 'jug', x: 0.5, depth: 0.1, h: 0.56 },
      { kind: 'apple', x: 0.28, depth: 0.7, h: 0.24 },
      { kind: 'apple', x: 0.74, depth: 0.78, h: 0.22 },
      { kind: 'lemon', x: 0.6, depth: 0.95, h: 0.14 },
    ],
  },
  {
    name: 'Row',
    items: [
      { kind: 'cup', x: 0.14, depth: 0.3, h: 0.24 },
      { kind: 'pear', x: 0.32, depth: 0.45, h: 0.32 },
      { kind: 'jug', x: 0.52, depth: 0.2, h: 0.42 },
      { kind: 'apple', x: 0.7, depth: 0.5, h: 0.24 },
      { kind: 'lemon', x: 0.86, depth: 0.6, h: 0.15 },
    ],
  },
];

/** Table geometry as fractions of the picture height: the edge of the table top and its depth. */
export const TABLE = { top: 0.58, depth: 0.3 };

export interface Light {
  /** Fractions of the picture width and height. */
  x: number;
  y: number;
}

/** Keeps the lamp in the upper half, off the very edges: it lights from above and to a side. */
export function clampLight(l: Light): Light {
  return { x: Math.min(0.96, Math.max(0.04, l.x)), y: Math.min(0.46, Math.max(0.06, l.y)) };
}

/** The lamp's slow circuit, used by the card and by the full view until the reader takes over. */
export function lightAt(seconds: number): Light {
  return clampLight({ x: 0.5 + 0.36 * Math.cos(seconds * 0.32), y: 0.24 + 0.1 * Math.sin(seconds * 0.5) });
}
