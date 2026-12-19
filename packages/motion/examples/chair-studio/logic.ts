// Pure maths: proxy angle, scroll pose, projection, prices

export type Vec3 = readonly [number, number, number];
/** A camera pose: where it stands and what it looks at. */
export interface Pose {
  pos: Vec3;
  look: Vec3;
}

/** Degrees the chair turns per pixel the invisible proxy is dragged. */
export const DEG_PER_PX = 0.45;

/** The chair's yaw in degrees: the resting turn plus whatever the proxy's x adds. */
export function angleOf(turn: number, x: number): number {
  return turn + x * DEG_PER_PX;
}

/** Folds the proxy's x into the turn, so the proxy can return to the centre of its long track. */
export function foldTurn(turn: number, x: number): number {
  return angleOf(turn, x);
}

/** The resting turn that makes the chair show `angle` while the proxy sits at `x`. */
export function turnFor(angle: number, x: number): number {
  return angle - x * DEG_PER_PX;
}

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const smoothstep = (t: number): number => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => (t >= 1 ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t) };
}

/** The chapter whose centre is nearest `progress` (chapters sit at 0, 1/(n-1), ... 1). */
export function chapterAt(progress: number, n: number): number {
  if (n < 2) return 0;
  return Math.round(clamp01(progress) * (n - 1));
}

/** The camera pose at scroll `progress`: each chapter's pose at its centre, eased between neighbours. */
export function poseAt(progress: number, poses: readonly Pose[]): Pose {
  const n = poses.length;
  if (n === 1) return poses[0]!;
  const f = clamp01(progress) * (n - 1);
  const i = Math.min(Math.floor(f), n - 2);
  return lerpPose(poses[i]!, poses[i + 1]!, smoothstep(f - i));
}

/** How far to pull the camera back so a narrow canvas still frames the chair (1 for a wide one). */
export function fitScale(aspect: number): number {
  if (!(aspect > 0)) return 1;
  return aspect >= 0.9 ? 1 : Math.min(2, 0.9 / aspect);
}

/** `pose` with the camera moved along its line of sight by `k` (fit and explode spread). */
export function zoomPose(pose: Pose, k: number): Pose {
  const [px, py, pz] = pose.pos;
  const [lx, ly, lz] = pose.look;
  return { pos: [lx + (px - lx) * k, ly + (py - ly) * k, lz + (pz - lz) * k], look: pose.look };
}

export interface Screen {
  x: number;
  y: number;
  /** In front of the camera and inside the depth range. */
  visible: boolean;
}

/** Projects world point `p` with a column-major view-projection matrix `m` to pixels in a w x h box. */
export function projectPoint(m: ArrayLike<number>, p: Vec3, w: number, h: number): Screen {
  const [x, y, z] = p;
  const cx = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!;
  const cy = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
  const cz = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!;
  const cw = m[3]! * x + m[7]! * y + m[11]! * z + m[15]!;
  if (cw <= 1e-6) return { x: 0, y: 0, visible: false };
  const nz = cz / cw;
  return { x: ((cx / cw + 1) / 2) * w, y: ((1 - cy / cw) / 2) * h, visible: nz >= -1 && nz <= 1 };
}

/** Where a label of size lw x lh goes for an anchor at (x, y): beside it, kept inside the w x h box. */
export function placeLabel(x: number, y: number, w: number, h: number, lw: number, lh: number, gap = 22, pad = 8): { x: number; y: number; flip: boolean } {
  const flip = x + gap + lw > w - pad;
  const lx = flip ? x - gap - lw : x + gap;
  return {
    x: Math.min(Math.max(lx, pad), Math.max(pad, w - pad - lw)),
    y: Math.min(Math.max(y - lh / 2, pad), Math.max(pad, h - pad - lh)),
    flip,
  };
}

export function formatPrice(n: number): string {
  const s = String(Math.round(n));
  return '$' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
