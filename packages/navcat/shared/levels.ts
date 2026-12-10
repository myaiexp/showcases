// Sample levels as three.js meshes: floors, walls, ramps and props
//
// Levels are sample data: each example hands their meshes to getPositionsAndIndices itself.
import * as THREE from 'three';
import { mulberry32 } from './random.ts';

export const FLOOR = 0xd9d2c3;
export const WALL = 0xb3a993;
export const PROP = 0xc9b48f;

export interface Level {
  /** Everything that walls or floors the level: the navmesh input and the pick targets. */
  meshes: THREE.Mesh[];
  /** The meshes in one group, ready for stage.add. */
  group: THREE.Group;
}

/** Clay material pushed back in depth, so navcat's debug helpers draw on top without flicker. */
export function clay(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
  });
}

/** A box `w`×`h`×`d` whose base sits at `y`, centred on x/z. */
export function block(w: number, h: number, d: number, x: number, y: number, z: number, color = WALL): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), clay(color));
  mesh.position.set(x, y + h / 2, z);
  return mesh;
}

/** A floor slab of `w`×`d` with its top at `y`. */
export function slab(w: number, d: number, x = 0, y = 0, z = 0, color = FLOOR): THREE.Mesh {
  return block(w, 0.2, d, x, y - 0.2, z, color);
}

/** Which way a ramp climbs. */
export type Rise = '+x' | '-x' | '+z' | '-z';

/**
 * A ramp of length `len` and width `width` climbing `rise` in direction `dir`, its low end at
 * (x, y, z): a thin slab tilted about its centre.
 */
export function ramp(len: number, width: number, rise: number, x: number, y: number, z: number, dir: Rise = '+x'): THREE.Mesh {
  const angle = Math.atan2(rise, len);
  const slope = Math.hypot(len, rise);
  const alongZ = dir === '+z' || dir === '-z';
  const sign = dir[0] === '+' ? 1 : -1;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(alongZ ? width : slope, 0.2, alongZ ? slope : width), clay(PROP));
  if (alongZ) {
    mesh.rotation.x = -sign * angle;
    mesh.position.set(x, y + rise / 2 - 0.1, z + (sign * len) / 2);
  } else {
    mesh.rotation.z = sign * angle;
    mesh.position.set(x + (sign * len) / 2, y + rise / 2 - 0.1, z);
  }
  return mesh;
}

/** A cylinder pillar of radius `r` and height `h` standing at (x, z). */
export function pillar(r: number, h: number, x: number, z: number, y = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), clay(WALL));
  mesh.position.set(x, y + h / 2, z);
  return mesh;
}

export function level(meshes: THREE.Mesh[]): Level {
  const group = new THREE.Group();
  group.add(...meshes);
  return { meshes, group };
}

/** A 20×20 courtyard: walls, an L-shaped block, pillars, and a raised deck reached by a ramp. */
export function courtyard(): Level {
  return level([
    slab(20, 20),
    block(20, 1.2, 0.4, 0, 0, -10.2),
    block(20, 1.2, 0.4, 0, 0, 10.2),
    block(0.4, 1.2, 20.8, -10.2, 0, 0),
    block(0.4, 1.2, 20.8, 10.2, 0, 0),
    block(7, 1.6, 0.6, -3.5, 0, -2),
    block(0.6, 1.6, 6, -6.7, 0, 1.3),
    block(0.6, 1.6, 7, 3, 0, 4.5),
    block(5, 1.6, 0.6, 6, 0, -5),
    pillar(0.6, 2.4, 5.5, 1.5),
    pillar(0.6, 2.4, -2, 6.5),
    pillar(0.6, 2.4, 0.5, -6.5),
    block(5, 1, 5, -6.5, 0, -6.5, PROP),
    ramp(3.5, 2, 1, -4, 0, -5.5),
  ]);
}

/** A 24×24 open plaza with scattered pillars and benches, for crowds. */
export function plaza(seed = 7): Level {
  const rand = mulberry32(seed);
  const meshes = [slab(24, 24)];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand() * 0.3;
    const r = 4.5 + rand() * 5;
    if (i % 3 === 0) meshes.push(block(2.4, 0.9, 0.8, Math.cos(a) * r, 0, Math.sin(a) * r, PROP));
    else meshes.push(pillar(0.5 + rand() * 0.3, 2.2, Math.cos(a) * r, Math.sin(a) * r));
  }
  meshes.push(pillar(1.4, 1.2, 0, 0));
  return level(meshes);
}

/** An `n`×`n` cell maze on a floor of `n * cell` units, carved by a seeded depth-first search. */
export function maze(n = 8, cell = 2.4, seed = 3): Level {
  const rand = mulberry32(seed);
  const size = n * cell;
  const half = size / 2;
  // walls[r][c] = [east, south] wall present
  const east = Array.from({ length: n }, () => new Array<boolean>(n).fill(true));
  const south = Array.from({ length: n }, () => new Array<boolean>(n).fill(true));
  const seen = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const stack: [number, number][] = [[0, 0]];
  seen[0]![0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1]!;
    const next = (
      [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ] as [number, number][]
    ).filter(([nr, nc]) => nr >= 0 && nc >= 0 && nr < n && nc < n && !seen[nr]![nc]);
    if (!next.length) {
      stack.pop();
      continue;
    }
    const [nr, nc] = next[Math.floor(rand() * next.length)]!;
    if (nr > r) south[r]![c] = false;
    else if (nr < r) south[nr]![c] = false;
    else if (nc > c) east[r]![c] = false;
    else east[r]![nc] = false;
    seen[nr]![nc] = true;
    stack.push([nr, nc]);
  }
  const t = 0.3;
  const h = 1.4;
  const meshes = [
    slab(size + 1, size + 1),
    block(size + t, h, t, 0, 0, -half),
    block(t, h, size + t, -half, 0, 0),
  ];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = -half + c * cell;
      const z = -half + r * cell;
      if (east[r]![c]) meshes.push(block(t, h, cell + t, x + cell, 0, z + cell / 2));
      if (south[r]![c]) meshes.push(block(cell + t, h, t, x + cell / 2, 0, z + cell));
    }
  }
  return level(meshes);
}

/** A row of rooms joined by doorways along a corridor: for doors, areas and filters. */
export function rooms(): Level {
  const meshes = [slab(22, 14), block(22, 1.6, 0.4, 0, 0, -7), block(22, 1.6, 0.4, 0, 0, 7)];
  meshes.push(block(0.4, 1.6, 14, -11, 0, 0), block(0.4, 1.6, 14, 11, 0, 0));
  // the corridor wall along z = 1, with one doorway per room
  for (const [x0, x1] of [
    [-11, -8.4],
    [-6.6, -1.4],
    [0.4, 5.6],
    [7.4, 11],
  ] as const) {
    meshes.push(block(x1 - x0, 1.6, 0.4, (x0 + x1) / 2, 0, 1));
  }
  // walls between the rooms
  for (const x of [-3.7, 3.7]) meshes.push(block(0.4, 1.6, 8, x, 0, -3));
  return level(meshes);
}
