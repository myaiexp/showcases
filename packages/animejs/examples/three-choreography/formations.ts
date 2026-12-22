// Formations: where each instance sits in five arrangements, how it is shaped and tinted, and the look around it
import * as THREE from 'three';

/** One instance's target state in one formation. Rotations are degrees (the adapter's unit). */
export interface Pose {
  x: number; y: number; z: number;
  sx: number; sy: number; sz: number;
  rx: number; ry: number; rz: number;
  /** 0..1 order in which this instance moves: its delay in the transition */
  d: number;
  color: string;
}

/** The scene's tone while a formation is showing. */
export interface Look {
  bg: string;
  fog: [near: number, far: number];
  /** instance gradient, then the emissive glow, the rim light, the key light and the sky light */
  a: string; b: string; glow: string; rim: string; key: string; sky: string;
  camera: [number, number, number];
  target: [number, number, number];
  /** how much the camera backs off on a narrow screen (a tunnel needs none) */
  fit: number;
  /** degrees per second the whole mesh turns */
  spin: number;
  /** optional breathing wave on the y axis */
  breath: number;
}

export interface Formation {
  name: string;
  caption: string;
  look: Look;
  /** i of `side * side`; fills `out` */
  pose: (i: number, side: number, out: Pose, c: { t: number }) => void;
}

const TAU = Math.PI * 2;
const dummy = new THREE.Object3D();
const c1 = new THREE.Color();
const c2 = new THREE.Color();
const mix = new THREE.Color();

/** Turn a tile so its +z faces `to`; writes degrees into the pose. */
function face(p: Pose, tx: number, ty: number, tz: number): void {
  dummy.position.set(p.x, p.y, p.z);
  dummy.lookAt(tx, ty, tz);
  const k = 180 / Math.PI;
  p.rx = dummy.rotation.x * k;
  p.ry = dummy.rotation.y * k;
  p.rz = dummy.rotation.z * k;
}

function formation(name: string, caption: string, look: Look, pose: Formation['pose']): Formation {
  return { name, caption, look, pose };
}

const grid = formation(
  'Tide',
  'A flat field that breathes in a wave from the middle.',
  {
    bg: '#04121c', fog: [12, 34], a: '#19d3c5', b: '#3d6bff', glow: '#06312f', rim: '#7ff4ff', key: '#d8fbff',
    sky: '#2a77a8', camera: [0, 7.5, 13], target: [0, -1.2, 0], fit: 1, spin: 0, breath: 0.75,
  },
  (i, side, p, c) => {
    const step = 14 / (side - 1);
    const ix = i % side;
    const iz = Math.floor(i / side);
    const gx = ix - (side - 1) / 2;
    const gz = iz - (side - 1) / 2;
    const dist = Math.hypot(gx, gz) / (Math.SQRT2 * (side - 1) / 2);
    Object.assign(p, { x: gx * step, y: -1.6, z: gz * step, sx: step * 0.8, sy: step * 0.3, sz: step * 0.8 });
    Object.assign(p, { rx: 0, ry: 0, rz: 0, d: dist });
    c.t = dist;
  },
);

const FIB = Math.PI * (1 + Math.sqrt(5));
const sphere = formation(
  'Ember',
  'Every tile turns to face outward on a Fibonacci sphere.',
  {
    bg: '#190a0d', fog: [10, 28], a: '#ff5a6a', b: '#ffc56b', glow: '#3a0e0a', rim: '#ffb07a', key: '#ffe9d2',
    sky: '#a8484a', camera: [0, 1.2, 13], target: [0, 0, 0], fit: 1, spin: 9, breath: 0,
  },
  (i, side, p, c) => {
    const n = side * side;
    const R = 4.7;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
    const th = FIB * (i + 0.5);
    const nx = Math.sin(phi) * Math.cos(th);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(th);
    const tile = Math.sqrt((4 * Math.PI * R * R) / n) * 0.84;
    Object.assign(p, { x: nx * R, y: ny * R, z: nz * R, sx: tile, sy: tile, sz: tile * 0.35 });
    face(p, nx * R * 2, ny * R * 2, nz * R * 2);
    Object.assign(p, { d: (1 - ny) / 2 });
    c.t = (1 - ny) / 2;
  },
);

const helix = formation(
  'Bloom',
  'Two strands wind around an axis, with rungs between them.',
  {
    bg: '#12061f', fog: [10, 30], a: '#b86bff', b: '#ff5fa8', glow: '#2c0a3a', rim: '#ff9be0', key: '#ffe3f6',
    sky: '#6a3aa8', camera: [8, 1, 11], target: [0, 0, 0], fit: 1, spin: -14, breath: 0,
  },
  (i, side, p, c) => {
    const u = 28 / side;
    const groups = Math.ceil((side * side) / 5);
    const m = Math.floor(i / 5);
    const r = i % 5;
    const R = 2.5;
    const H = 11.5;
    const turns = 2.6;
    const at = (t: number, strand: number): [number, number, number] => {
      const a = t * turns * TAU + strand * Math.PI;
      return [Math.cos(a) * R, (t - 0.5) * H, Math.sin(a) * R];
    };
    if (r < 4) {
      const t = (m * 2 + (r >> 1)) / (groups * 2);
      const [x, y, z] = at(t, r & 1);
      const tile = 0.27 * u;
      Object.assign(p, { x, y, z, sx: tile, sy: tile, sz: tile * 0.6, d: t });
      face(p, x * 2, y, z * 2);
      c.t = t * 0.7 + (r & 1) * 0.1;
    } else {
      const t = (m + 0.5) / groups;
      const [ax, ay, az] = at(t, 0);
      const [bx, by, bz] = at(t, 1);
      const w = (m * 0.382) % 1;
      const x = ax + (bx - ax) * w;
      const z = az + (bz - az) * w;
      const tile = 0.17 * u;
      Object.assign(p, { x, y: ay + (by - ay) * w, z, sx: tile, sy: tile, sz: tile, d: t });
      Object.assign(p, { rx: 0, ry: (t * 360 * turns) % 360, rz: 45 });
      c.t = 1;
    }
  },
);

const tunnel = formation(
  'Signal',
  'Rings of tiles lined up into a tunnel the camera slides down.',
  {
    bg: '#031317', fog: [6, 26], a: '#7dffa0', b: '#00bfff', glow: '#02302a', rim: '#9bffe9', key: '#d9fff6',
    sky: '#1d8a8a', camera: [0, 0.3, 12], target: [0, 0, -13], fit: 0, spin: 0, breath: 0,
  },
  (i, side, p, c) => {
    const ring = Math.floor(i / side);
    const k = i % side;
    const zs = 24 / (side - 1);
    const rr = 3.5 + 0.55 * Math.sin(ring * 0.5);
    const a = (k / side) * TAU + ring * 0.12;
    const tile = Math.min(zs, (TAU * rr) / side) * 0.78;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    Object.assign(p, { x, y, z: 10 - ring * zs, sx: tile, sy: tile, sz: tile * 0.3 });
    face(p, 0, 0, p.z);
    Object.assign(p, { d: ring / (side - 1) });
    c.t = (ring / (side - 1)) * 0.8 + (k % 2) * 0.2;
  },
);

const skyline = formation(
  'Dusk',
  'A field of columns rises, tallest at the heart of the city.',
  {
    bg: '#14091c', fog: [14, 38], a: '#ffb347', b: '#ff3f7a', glow: '#3a1226', rim: '#ff9a6e', key: '#ffe0c2',
    sky: '#8a3d7e', camera: [9.5, 6.5, 12], target: [0, 0.6, 0], fit: 1, spin: 0, breath: 0,
  },
  (i, side, p, c) => {
    const step = 14 / (side - 1);
    const u = 28 / side;
    const ix = i % side;
    const iz = Math.floor(i / side);
    const gx = ix - (side - 1) / 2;
    const gz = iz - (side - 1) / 2;
    const rn = Math.hypot(gx, gz) / ((side - 1) / 2);
    const noise = 0.5 + 0.5 * Math.sin(ix * u * 1.7 + iz * u * 0.6) * Math.cos(iz * u * 1.3 - ix * u * 0.4);
    const h = 0.35 + 6.4 * Math.max(0, 1 - rn) ** 1.4 * (0.25 + 0.75 * noise);
    const w = step * 0.74;
    Object.assign(p, { x: gx * step, y: -3 + h / 2, z: gz * step, sx: w, sy: h, sz: w });
    // rn is 1 at the middle of an edge and √2 in the corners
    Object.assign(p, { rx: 0, ry: 0, rz: 0, d: rn / Math.SQRT2 });
    c.t = Math.min(1, h / 5.5);
  },
);

export const FORMATIONS: Formation[] = [grid, sphere, helix, tunnel, skyline];

/** Every instance's pose for one formation, with its gradient colour resolved. */
export function layout(f: Formation, side: number): Pose[] {
  const c = { t: 0 };
  c1.set(f.look.a);
  c2.set(f.look.b);
  return Array.from({ length: side * side }, (_, i) => {
    const p = { x: 0, y: 0, z: 0, sx: 1, sy: 1, sz: 1, rx: 0, ry: 0, rz: 0, d: 0, color: '' } as Pose;
    f.pose(i, side, p, c);
    p.color = `#${mix.copy(c1).lerp(c2, c.t).getHexString()}`;
    return p;
  });
}
