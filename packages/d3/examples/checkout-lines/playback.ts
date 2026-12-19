// The playback clock: simulated minutes advance at a chosen speed, hold at the end, then loop with a fade
const FADE_MS = 450;
const HOLD_MS = 3000;
const MAX_STEP_MS = 100;

export interface Clock {
  /** Simulated minutes into the afternoon. */
  readonly t: number;
  /** 0..1 opacity of the whole scene: dips at the loop point and after every restart. */
  readonly fade: number;
  speed: number;
  length: number;
  /** Advances by `dtMs` of real time; returns true when it just looped. */
  tick(dtMs: number): boolean;
  restart(): void;
}

export function createClock(length: number, speed: number): Clock {
  let t = 0;
  let since = 0;
  let held = 0;
  const clock: Clock = {
    get t() {
      return t;
    },
    get fade() {
      const inn = Math.min(1, since / FADE_MS);
      const out = t >= clock.length ? Math.max(0, Math.min(1, (HOLD_MS - held) / FADE_MS)) : 1;
      return Math.min(inn, out);
    },
    speed,
    length,
    tick(dtMs) {
      const dt = Math.min(dtMs, MAX_STEP_MS);
      since += dt;
      if (t < clock.length) {
        t = Math.min(clock.length, t + (dt / 1000) * clock.speed);
        return false;
      }
      held += dt;
      if (held < HOLD_MS) return false;
      clock.restart();
      return true;
    },
    restart() {
      t = 0;
      since = 0;
      held = 0;
    },
  };
  return clock;
}
