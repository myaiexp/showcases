// Pottery wheel: glazes as @scene fill expressions (variables in p, normal and a gloss term)

export interface Glaze {
  id: string;
  name: string;
  /** Two colours for the chip's swatch. */
  swatch: [string, string];
  /** Variable rows for the lathe block; the last one declares `glaze`, the colour before firing. */
  rows: string[];
  /** Strength of the kiln's sheen on the fired surface. */
  gloss: number;
}

export const GLAZES: readonly Glaze[] = [
  {
    id: 'celadon',
    name: 'Celadon',
    swatch: ['#6f9d88', '#c4d9c3'],
    gloss: 0.32,
    rows: [
      // pools deeper where it runs down, crazed with a net of fine lines
      'pool: smoothstep(-.9, .8, p.y)',
      'net: abs(sin(p.x * 15 + sin(p.y * 9) * 2) * sin(p.z * 15 + sin(p.x * 8) * 2) * sin(p.y * 12 + sin(p.z * 7) * 2))',
      'glaze: mix(#527f6c, #c6dbc6, pool) * (.78 + .22 * smoothstep(0, .03, net))',
    ],
  },
  {
    id: 'tenmoku',
    name: 'Tenmoku',
    swatch: ['#1f120e', '#a2582a'],
    gloss: 0.6,
    rows: [
      // iron black that breaks to rust at the rim and on edges that face up, in hare's-fur streaks
      'streak: .5 + .5 * sin(atan(p.z, p.x) * 13 + p.y * 7)',
      'rim: smoothstep(.45, .95, p.y) * (.35 + .65 * streak) + .35 * smoothstep(.5, 1, normal.y)',
      'glaze: mix(#2a1710, #b2662f, clamp(rim, 0, 1))',
    ],
  },
  {
    id: 'banded',
    name: 'Banded',
    swatch: ['#e8dcc2', '#b4532f'],
    gloss: 0.3,
    rows: [
      // slip stripes, one band every fifth of a unit, with a dark line between
      'band: floor(p.y * 4.5)',
      'edge: 1 - smoothstep(.42, .5, abs(fract(p.y * 4.5) - .5))',
      'glaze: mix(#eadfc6, #b4532f, mod(band, 2)) * (1 - .22 * edge)',
    ],
  },
  {
    id: 'speckled',
    name: 'Speckled',
    swatch: ['#d9c7a3', '#5a402c'],
    gloss: 0.18,
    rows: [
      // iron specks hashed from the point, over oatmeal stoneware
      'cell: floor(p * 42)',
      'hash: fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453)',
      'glaze: mix(#dccba9, #4d3524, step(.935, hash)) * (.94 + .06 * hash)',
    ],
  },
];

export const glazeById = (id: string): Glaze => GLAZES.find((g) => g.id === id) ?? GLAZES[0]!;

/** The lathe's fill: the glaze as thrown (chalky, dry) or fired (true colour plus kiln sheen). */
export function fillRow(g: Glaze, fired: boolean): string {
  if (!fired) return 'fill: mix(glaze * .8, vec3(.8, .77, .7), .5)';
  const sheen = `${g.gloss} * pow(max(dot(normal, vec3(-.26, .4, .89)), 0), 36)`;
  return `fill: glaze + vec3(1, .96, .88) * ${sheen}`;
}
