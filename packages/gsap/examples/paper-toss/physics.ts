// Paper Toss physics: the world-to-screen projection, flick mapping, landing prediction and the rim tests
export const G = 9.8;
export const BALL_R = 0.14; // metres
export const BIN_H = 0.72;
export const BIN_R = 0.55; // radius of the bin's opening
export const CAM_D = 6; // depth at which things shrink to half size
export const ART = 100; // art units per metre in the drawn props

export interface Geo {
  w: number;
  h: number;
  cx: number;
  hy: number; // the horizon: where the floor meets the wall
  baseY: number; // the floor's screen y at z = 0, the thrower's feet
  px: number; // pixels per metre at z = 0
}

export interface Pos {
  x: number;
  y: number;
  z: number;
}

export interface Launch {
  vx: number;
  vy: number;
  vz: number;
  ax: number; // wind
}

export function makeGeo(w: number, h: number): Geo {
  return { w, h, cx: w / 2, hy: h * 0.36, baseY: h * 0.9, px: Math.min(h * 0.4, w * 0.42) };
}

export const depthScale = (z: number): number => 1 / (1 + z / CAM_D);

/** Screen point and size scale (px per metre / px per metre at z = 0) of a world point. */
export function project(g: Geo, x: number, y: number, z: number): { sx: number; sy: number; s: number } {
  const s = depthScale(z);
  return { sx: g.cx + x * s * g.px, sy: g.hy + (g.baseY - g.hy) * s - y * s * g.px, s };
}

/** Flick speeds are in stage heights per second, so a phone and a desktop need the same gesture. */
export function launch(vn: number, vxn: number, wind: number): Launch {
  const v = Math.min(4.5, Math.max(0.5, vn));
  return {
    // z grows with the square root of the speed: a flick that is 10% off is only 5% off the mark
    vz: 4.3 * Math.sqrt(v / 2.2),
    vy: 3.4 + 0.5 * v,
    vx: Math.max(-3, Math.min(3, vxn * 0.9)),
    ax: wind,
  };
}

/** Where the ball passes the height of the bin's rim on its way down, or null if it never gets there. */
export function crossing(l: Launch, p0: Pos, h = BIN_H): { t: number; x: number; z: number } | null {
  const disc = l.vy * l.vy - 2 * G * (h - p0.y);
  if (disc < 0) return null;
  const t = (l.vy + Math.sqrt(disc)) / G;
  return { t, x: p0.x + l.vx * t + 0.5 * l.ax * t * t, z: p0.z + l.vz * t };
}

/** The flick that lands the ball at (binX + dx, binZ + dz): used by the scripted throws. */
export function solveFlick(binZ: number, dx: number, dz: number, wind: number, p0: Pos): { vn: number; vxn: number } {
  let lo = 0.5;
  let hi = 4.5;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    const c = crossing(launch(mid, 0, wind), p0);
    if (c && c.z < binZ + dz - p0.z) lo = mid;
    else hi = mid;
  }
  const vn = (lo + hi) / 2;
  const c = crossing(launch(vn, 0, wind), p0);
  const t = c ? c.t : 0.8;
  const vx = t > 0 ? (dx - p0.x - 0.5 * wind * t * t) / t : 0;
  return { vn, vxn: vx / 0.9 };
}

export type Verdict =
  | { kind: 'in' | 'rim'; x: number; y: number; z: number }
  | { kind: 'floor'; x: number; y: number; z: number };

/** Tests one step of the ball's flight against the bin and the floor. */
export function judge(prev: Pos, cur: Pos, binX: number, binZ: number): Verdict | null {
  const d = (x: number, z: number): number => Math.hypot(x - binX, z - binZ);
  if (prev.y > BIN_H && cur.y <= BIN_H) {
    const f = (prev.y - BIN_H) / (prev.y - cur.y);
    const x = prev.x + (cur.x - prev.x) * f;
    const z = prev.z + (cur.z - prev.z) * f;
    const r = d(x, z);
    if (r <= BIN_R - 0.06) return { kind: 'in', x, y: BIN_H, z };
    if (r <= BIN_R + BALL_R) return { kind: 'rim', x, y: BIN_H, z };
  } else if (cur.y < BIN_H && cur.y > BALL_R && d(cur.x, cur.z) < BIN_R * 0.85 + BALL_R) {
    return { kind: 'rim', x: cur.x, y: cur.y, z: cur.z }; // it ran into the side of the bin
  }
  if (cur.y <= BALL_R) return { kind: 'floor', x: cur.x, y: BALL_R, z: cur.z };
  return null;
}
