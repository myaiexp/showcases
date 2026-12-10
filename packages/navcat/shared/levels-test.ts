// Test-bench levels, each varying one thing: step height, slope, headroom, gap
import { block, level, type Level, PROP, ramp, slab } from './levels.ts';

/** The heights of the blocks in `steps()`, lowest first. */
export const STEP_HEIGHTS = [0.15, 0.3, 0.45, 0.6, 0.8, 1.0];

/** A floor with six blocks of rising height: which tops can an agent climb onto? */
export function steps(): Level {
  return level([
    slab(18, 10),
    ...STEP_HEIGHTS.map((h, i) => block(2.2, h, 4, -6.5 + i * 2.6, 0, -1.5, PROP)),
  ]);
}

/** The slope angles of the ramps in `slopes()`, in degrees. */
export const SLOPE_ANGLES = [15, 25, 35, 45, 55];

/** Five ramps of rising steepness climbing from a floor to a deck 1.6 high. */
export function slopes(): Level {
  const rise = 1.6;
  const meshes = [slab(18, 12, 0, 0, 2), slab(18, 3, 0, rise, -5.5)];
  SLOPE_ANGLES.forEach((deg, i) => {
    const len = rise / Math.tan((deg * Math.PI) / 180);
    meshes.push(ramp(len, 2, rise, -7 + i * 3.5, 0, -4 + len, '-z'));
  });
  return level(meshes);
}

/** The clearances under the beams in `beams()`, lowest first. */
export const BEAM_HEIGHTS = [0.8, 1.2, 1.6, 2.0, 2.4];

/** A floor under five floating beams of rising clearance: which can a tall agent walk under? */
export function beams(): Level {
  return level([
    slab(18, 10),
    // narrow enough that erosion leaves no walkable strip on top
    ...BEAM_HEIGHTS.map((h, i) => block(0.4, 0.3, 8, -6 + i * 3, h, 0, PROP)),
  ]);
}

/** The widths of the gaps in `corridors()`, narrowest first. */
export const GAP_WIDTHS = [0.4, 0.7, 1.0, 1.4, 2.0];

/** A floor split by a wall with five doorways of rising width: which can a wide agent pass? */
export function corridors(): Level {
  const meshes = [slab(18, 12)];
  let x = -9;
  GAP_WIDTHS.forEach((w, i) => {
    const centre = -6.4 + i * 3.2;
    meshes.push(block(centre - w / 2 - x, 1.4, 0.5, (x + centre - w / 2) / 2, 0, 0));
    x = centre + w / 2;
  });
  meshes.push(block(9 - x, 1.4, 0.5, (x + 9) / 2, 0, 0));
  return level(meshes);
}
