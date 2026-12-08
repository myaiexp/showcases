// Everyday things and their areas in square metres, to put a cell's area in scale
export const THINGS: readonly { name: string; m2: number }[] = [
  { name: 'the whole Earth', m2: 5.1e14 },
  { name: 'Russia', m2: 1.71e13 },
  { name: 'France', m2: 5.5e11 },
  { name: 'Paris', m2: 1.05e8 },
  { name: 'Central Park', m2: 3.41e6 },
  { name: 'a football pitch', m2: 7140 },
  { name: 'a tennis court', m2: 261 },
  { name: 'a living room', m2: 20 },
  { name: 'a sheet of A4 paper', m2: 0.0624 },
  { name: 'a credit card', m2: 0.00462 },
  { name: 'a fingernail', m2: 1e-4 },
  { name: 'a grain of rice', m2: 1.2e-5 },
];

/** The thing whose area is closest to `m2` on a log scale, and the ratio of `m2` to it. */
export function nearest(m2: number): { name: string; ratio: number } {
  let best = THINGS[0]!;
  for (const t of THINGS) if (Math.abs(Math.log(t.m2 / m2)) < Math.abs(Math.log(best.m2 / m2))) best = t;
  return { name: best.name, ratio: m2 / best.m2 };
}
