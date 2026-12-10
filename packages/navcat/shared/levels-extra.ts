// Larger sample levels: rolling terrain, islands over a void, two-storey tower
import * as THREE from 'three';
import type { Vec3 } from 'navcat';
import { block, clay, FLOOR, level, type Level, PROP, pillar, ramp, slab } from './levels.ts';
import { mulberry32 } from './random.ts';

/** Smooth seeded value noise in [0, 1] over the plane. */
function valueNoise(seed: number): (x: number, z: number) => number {
  const rand = mulberry32(seed);
  const grid = Array.from({ length: 64 * 64 }, () => rand());
  const at = (i: number, j: number): number => grid[(((j % 64) + 64) % 64) * 64 + (((i % 64) + 64) % 64)]!;
  const s = (t: number): number => t * t * (3 - 2 * t);
  return (x, z) => {
    const i = Math.floor(x);
    const j = Math.floor(z);
    const fx = s(x - i);
    const fz = s(z - j);
    const a = at(i, j) + (at(i + 1, j) - at(i, j)) * fx;
    const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fx;
    return a + (b - a) * fz;
  };
}

/**
 * Rolling hills `size` units across, `segments` quads a side: gentle valleys you can walk and
 * ridges too steep to climb. One mesh, so getPositionsAndIndices gets one indexed surface.
 */
export function terrain(size = 26, segments = 64, seed = 5, relief = 7): Level {
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2); // lie flat, keeping counter-clockwise winding seen from above
  const noise = valueNoise(seed);
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = noise(x / 5 + 10, z / 5 + 10) * 0.75 + noise(x / 2.2, z / 2.2) * 0.25;
    pos.setY(i, Math.pow(h, 2.2) * relief);
  }
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, clay(FLOOR));
  return level([ground]);
}

export interface Islands extends Level {
  /** Pairs of points facing each other across each gap: where an off-mesh jump fits. */
  hops: [Vec3, Vec3][];
}

/** Five platforms at different heights over a void, with gaps no walker can cross on its own. */
export function islands(): Islands {
  const tops: [number, number, number, number, number][] = [
    // x, z, width, depth, top height
    [-7, -5, 6, 6, 0],
    [1.5, -5, 6, 6, 0.6],
    [9, -3, 5, 8, 1.4],
    [1.5, 4.5, 6, 6, 0],
    [-7, 4.5, 6, 6, 1],
  ];
  const meshes = tops.map(([x, z, w, d, y]) => block(w, y + 1, d, x, -1, z, PROP));
  const hops: [Vec3, Vec3][] = [
    [[-4.6, 0, -5], [-0.9, 0.6, -5]],
    [[3.9, 0.6, -4], [7, 1.4, -4]],
    [[1.5, 0.6, -2.6], [1.5, 0, 2.1]],
    [[-0.9, 0, 4.5], [-4.6, 1, 4.5]],
    [[-7, 1, 2.1], [-7, 0, -2.6]],
  ];
  return { ...level(meshes), hops };
}

/**
 * A two-storey tower beside an open yard: a ramp from the yard to a first-floor deck, a second
 * ramp on the deck up to a top floor, a lookout bridge, and pillars holding it up.
 */
export function tower(): Level {
  return level([
    slab(18, 18),
    slab(7, 16, 5.5, 3, 0), // first floor: x 2..9, z -8..8, top y = 3
    ramp(6, 2, 3, -4, 0, 6.5, '+x'), // yard -> first floor
    slab(7, 6, 5.5, 6, -5), // top floor: x 2..9, z -8..-2, top y = 6
    ramp(6, 2, 3, 4, 3, 4, '-z'), // first floor -> top floor
    slab(5, 2, -0.5, 6, -5), // lookout bridge west from the top floor
    pillar(0.3, 3, 2.4, 7.6),
    pillar(0.3, 3, 8.6, 7.6),
    pillar(0.3, 6, 2.4, -7.6),
    pillar(0.3, 6, 8.6, -7.6),
    pillar(0.3, 6, -2.6, -5),
    block(0.3, 1, 16, 9.2, 3, 0),
    block(1.6, 0.8, 1.6, 7, 3, 2),
    block(1.4, 1, 3, -4, 0, 0),
    block(3, 1, 1.4, -5, 0, -5),
  ]);
}
