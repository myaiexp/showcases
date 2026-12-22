// Gravel Rally ghost: capped 20 Hz lap recorder and replay
import { angleDiff } from './angle.ts';

export const GHOST_HZ = 20;
/** Frames kept at most: 3 minutes of one lap. A longer lap is cut off, not grown. */
export const GHOST_CAP = GHOST_HZ * 180;

/** A finished lap: packed x, y, heading per frame, how long it took, and the clock at each gate. */
export interface GhostLap {
  frames: Float32Array;
  count: number;
  time: number;
  splits: number[];
}

export interface Pose {
  x: number;
  y: number;
  a: number;
}

export interface Recorder {
  /** Frames written so far in the lap being recorded. */
  readonly count: number;
  readonly cap: number;
  /** Starts a new lap, reusing the buffer. */
  reset(): void;
  /** Offers the car's pose at `lapTime` seconds into the lap; stored when a 20 Hz tick is due. */
  push(lapTime: number, x: number, y: number, a: number): boolean;
  /** Copies the recorded lap out (the buffer stays for the next one). */
  freeze(time: number, splits: number[]): GhostLap;
}

export function createRecorder(cap: number = GHOST_CAP): Recorder {
  const buf = new Float32Array(cap * 3);
  let count = 0;
  return {
    get count() {
      return count;
    },
    cap,
    reset() {
      count = 0;
    },
    push(lapTime, x, y, a) {
      if (count >= cap || lapTime < count / GHOST_HZ) return false;
      buf[count * 3] = x;
      buf[count * 3 + 1] = y;
      buf[count * 3 + 2] = a;
      count++;
      return true;
    },
    freeze(time, splits) {
      return { frames: buf.slice(0, count * 3), count, time, splits: splits.slice() };
    },
  };
}

/** The ghost's pose `t` seconds into its lap, or false once it has finished (it sits at the line). */
export function sample(lap: GhostLap, t: number, out: Pose): boolean {
  if (lap.count === 0) return false;
  const f = Math.max(0, t) * GHOST_HZ;
  const i = Math.min(Math.floor(f), lap.count - 1);
  const j = Math.min(i + 1, lap.count - 1);
  const u = Math.min(1, f - i);
  const b = lap.frames;
  out.x = b[i * 3]! + (b[j * 3]! - b[i * 3]!) * u;
  out.y = b[i * 3 + 1]! + (b[j * 3 + 1]! - b[i * 3 + 1]!) * u;
  out.a = b[i * 3 + 2]! + angleDiff(b[i * 3 + 2]!, b[j * 3 + 2]!) * u;
  return t <= lap.time + 0.5;
}
