// Extra sample levels: islets, hall, rooftops, yard, rooms with doors
import { block, level, type Level, PROP, pillar, slab } from './levels.ts';

/** The edge lengths of the islets in `islets()`, in metres. */
export const ISLET_SIZES = [0.3, 0.45, 0.6, 0.75, 0.9, 1.2];

/** A floor with six square blocks of rising size, each too tall to step onto: separate tiny regions. */
export function islets(): Level {
  return level([
    slab(18, 8),
    ...ISLET_SIZES.map((s, i) => block(s, 1, s, -6.5 + i * 2.6, 0, 0, PROP)),
  ]);
}

/** A wide empty hall with two pillars: long polygon edges to split. */
export function hall(): Level {
  return level([slab(26, 14), block(1.5, 1.4, 1.5, -4, 0, 1, PROP), block(1.5, 1.4, 1.5, 5, 0, -2, PROP)]);
}

/** A 20×14 yard with four tall blocks whose flat tops are walkable but out of reach. */
export function rooftops(): Level {
  return level([
    slab(20, 14),
    block(3, 3, 3, -6, 0, -3, PROP),
    block(2.5, 2.6, 2.5, 0, 0, 3, PROP),
    block(3, 3.4, 2, 6, 0, -2, PROP),
    block(2, 2.8, 2, -2.5, 0, -4.5, PROP),
  ]);
}

/** A 22×14 open yard with two pillars: ground to paint areas on. */
export function yard(): Level {
  return level([slab(22, 14), pillar(0.6, 2.2, -4, 4.5), pillar(0.6, 2.2, 5, -3.5)]);
}

/** Door positions in `roomsLoop()`: [x, z, width along its wall, facing axis]. */
export const LOOP_DOORS: { x: number; z: number; along: 'x' | 'z' }[] = [
  { x: -7.5, z: 1, along: 'x' }, // room A to the corridor
  { x: -0.5, z: 1, along: 'x' }, // room B to the corridor
  { x: 6.5, z: 1, along: 'x' }, // room C to the corridor
  { x: -3.7, z: -3.4, along: 'z' }, // room A to room B
  { x: 3.7, z: -3.4, along: 'z' }, // room B to room C
];

/** Three rooms along a corridor, each with a door to it, and doors joining the rooms in a chain. */
export function roomsLoop(): Level {
  const meshes = [slab(22, 14), block(22, 1.6, 0.4, 0, 0, -7), block(22, 1.6, 0.4, 0, 0, 7)];
  meshes.push(block(0.4, 1.6, 14, -11, 0, 0), block(0.4, 1.6, 14, 11, 0, 0));
  for (const [x0, x1] of [[-11, -8.4], [-6.6, -1.4], [0.4, 5.6], [7.4, 11]] as const) {
    meshes.push(block(x1 - x0, 1.6, 0.4, (x0 + x1) / 2, 0, 1));
  }
  // the walls between the rooms, each with a 1.8 m doorway
  for (const x of [-3.7, 3.7]) meshes.push(block(0.4, 1.6, 2.7, x, 0, -5.65), block(0.4, 1.6, 3.5, x, 0, -0.75));
  return level(meshes);
}

/** The ladders of `ladderYard()`: where a walker steps on and off (the connection ends), and the wall each leans on. */
export const LADDERS: { from: [number, number, number]; to: [number, number, number]; wall: [number, number, number] }[] = [
  { from: [0.9, 0, -3], to: [2.2, 3, -3], wall: [1.42, 0, -3] }, // up the west face of the tower
  { from: [-2.9, 0, 3], to: [-4.2, 1.6, 3], wall: [-3.42, 0, 3] }, // up the east face of the low platform
];

/** A yard with a 3 m tower and a 1.6 m platform, too high to step onto: only ladders reach them. */
export function ladderYard(): Level {
  return level([slab(18, 12), block(5, 3, 5, 4, 0, -3, PROP), block(3, 1.6, 3, -5, 0, 3, PROP)]);
}
