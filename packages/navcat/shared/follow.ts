// Walks a point along a polyline at a fixed speed, to animate drawn paths
import type { Vec3 } from 'navcat';

export interface Follower {
  /** Where the walker is now. */
  position: Vec3;
  /** Heading on the ground plane, in radians about +y (for `rotation.y`). */
  heading: number;
  /** True once the last point is reached. */
  done: boolean;
  /** Starts over on a new polyline, from its first point. */
  reset(points: readonly Vec3[]): void;
  /** Moves `speed * dt` along the polyline. */
  step(dt: number): void;
}

export function follower(speed: number, points: readonly Vec3[] = []): Follower {
  let route: readonly Vec3[] = [];
  let leg = 1;
  const f: Follower = {
    position: [0, 0, 0],
    heading: 0,
    done: true,
    reset(next) {
      route = next;
      leg = 1;
      f.done = route.length < 2;
      if (route[0]) f.position = [...route[0]];
    },
    step(dt) {
      let budget = speed * dt;
      while (!f.done && budget > 0) {
        const target = route[leg]!;
        const d = [target[0] - f.position[0], target[1] - f.position[1], target[2] - f.position[2]];
        const dist = Math.hypot(d[0]!, d[1]!, d[2]!);
        if (d[0]! * d[0]! + d[2]! * d[2]! > 1e-6) f.heading = Math.atan2(d[0]!, d[2]!);
        if (dist <= budget) {
          f.position = [...target];
          budget -= dist;
          leg++;
          f.done = leg >= route.length;
        } else {
          const k = budget / dist;
          f.position = [f.position[0] + d[0]! * k, f.position[1] + d[1]! * k, f.position[2] + d[2]! * k];
          budget = 0;
        }
      }
    },
  };
  f.reset(points);
  return f;
}
