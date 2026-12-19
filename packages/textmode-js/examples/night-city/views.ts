// Night city views: eye, target and field of view for the three cameras
// Numbers only. World y points down, so "up" is -y; pitch is how far the camera looks down.
import { STREET_LINES, rooftopTower, type City } from './city.ts';

export type ViewName = 'aerial' | 'rooftop' | 'street';
export type V3 = [number, number, number];

export const VIEWS: { id: ViewName; label: string }[] = [
  { id: 'aerial', label: 'Aerial' },
  { id: 'rooftop', label: 'Rooftop' },
  { id: 'street', label: 'Street' },
];

/** What the reader (or the autopilot) changes: spin, tilt and zoom, kept apart for each view. */
export interface Look {
  yaw: number;
  pitch: number;
  zoom: number;
}

export interface Pose {
  eye: V3;
  target: V3;
  fov: number;
}

const PITCH_RANGE: Record<ViewName, [number, number]> = { aerial: [0.14, 1.35], rooftop: [-0.45, 0.85], street: [-0.4, 0.5] };

export function defaultLook(view: ViewName): Look {
  return { yaw: view === 'aerial' ? 0.5 : 0, pitch: view === 'aerial' ? 0.82 : view === 'rooftop' ? 0.06 : -0.02, zoom: 1 };
}

export function clampLook(view: ViewName, look: Look): void {
  const [lo, hi] = PITCH_RANGE[view];
  look.pitch = Math.min(hi, Math.max(lo, look.pitch));
  look.zoom = Math.min(1.6, Math.max(0.45, look.zoom));
}

const along = (eye: V3, yaw: number, pitch: number, len: number): V3 => [
  eye[0] + Math.sin(yaw) * Math.cos(pitch) * len,
  eye[1] + Math.sin(pitch) * len,
  eye[2] + Math.cos(yaw) * Math.cos(pitch) * len,
];

/** `aerialDist` is the distance at which the whole block fits the screen (it follows the grid). */
export function poseFor(view: ViewName, look: Look, city: City, secs: number, aerialDist: number): Pose {
  if (view === 'aerial') {
    const d = aerialDist * look.zoom;
    const target: V3 = [0, 3, 0];
    const eye: V3 = [
      Math.sin(look.yaw) * Math.cos(look.pitch) * d,
      target[1] - Math.sin(look.pitch) * d,
      Math.cos(look.yaw) * Math.cos(look.pitch) * d,
    ];
    return { eye, target, fov: 46 };
  }
  if (view === 'rooftop') {
    const tw = rooftopTower(city);
    const eye: V3 = [
      tw.cx + (tw.cx < 0 ? -1 : 1) * (tw.w / 2 - 0.9),
      -(tw.h + 1.7),
      tw.cz + (tw.cz < 0 ? -1 : 1) * (tw.d / 2 - 0.9),
    ];
    // Facing the middle of the block, then turned by the reader.
    return { eye, target: along(eye, Math.atan2(-tw.cx, -tw.cz) + look.yaw, look.pitch, 30), fov: 66 * look.zoom };
  }
  // Street level: a slow walk down the middle of one street.
  const eye: V3 = [STREET_LINES[2]!, -2.3, Math.sin(secs * 0.06) * 22];
  return { eye, target: along(eye, look.yaw, look.pitch, 30), fov: 76 * look.zoom };
}

export function lerpPose(a: Pose, b: Pose, k: number): Pose {
  const mix = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  return { eye: mix(a.eye, b.eye), target: mix(a.target, b.target), fov: a.fov + (b.fov - a.fov) * k };
}

/** Heading of a pose in radians (0 looks toward +z), for placing the moon and stars on the sky. */
export function headingOf(p: Pose): number {
  return Math.atan2(p.target[0] - p.eye[0], p.target[2] - p.eye[2]);
}

/** How far a pose looks down, in radians. */
export function pitchOf(p: Pose): number {
  const dx = p.target[0] - p.eye[0];
  const dz = p.target[2] - p.eye[2];
  return Math.atan2(p.target[1] - p.eye[1], Math.hypot(dx, dz));
}
