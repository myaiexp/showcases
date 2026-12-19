// The shared pose of the field: where each firefly is, in head space, at time t with the head at yaw
import { FLY_COUNT } from './data.ts';
import { pullAt, toHead, worldAt, type Head } from './flight.ts';

export interface Pose {
  heads: Head[];
  pulls: number[];
}

export const newPose = (): Pose => ({
  heads: Array.from({ length: FLY_COUNT }, () => ({ x: 0, y: 0, f: 1 })),
  pulls: new Array<number>(FLY_COUNT).fill(0),
});

/** Fills `out` from the clock `t`, the head's `yaw` and each firefly's call times. */
export function poseAt(t: number, yaw: number, calls: readonly (readonly number[])[], out: Pose): Pose {
  for (let i = 0; i < FLY_COUNT; i++) {
    const pull = pullAt(calls[i]!, t);
    out.pulls[i] = pull;
    out.heads[i] = toHead(worldAt(i, t, pull), yaw);
  }
  return out;
}
