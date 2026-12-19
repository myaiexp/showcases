// Moth rules: scoring, target bank, lanes, moth lock, multiball, ball save
export const BALLS = 3;
export const SAVE_MS = 7000;
export const LANTERN_MS = 9000;
export const MULT_CAP = 5;
export const BANK = 4;
export const LANE_COUNT = 3;

export type TableEventType = 'lantern' | 'lock' | 'multiball' | 'ballSave' | 'saveEnd' | 'lanes' | 'ball' | 'over' | 'multiballEnd';
export interface TableEvent {
  type: TableEventType;
  /** Points the event itself scored (already in `score`). */
  points?: number;
}

export interface TableState {
  score: number;
  /** The ball being played, 1..BALLS. */
  ball: number;
  /** Balls still to be played, this one included. */
  ballsLeft: number;
  /** Balls free on the table (or in the plunger lane). */
  inPlay: number;
  /** Balls held in the moth lock. */
  locked: number;
  multiball: boolean;
  /** Bonus multiplier, 1..MULT_CAP; lost with the ball. */
  mult: number;
  /** Milliseconds the lantern still burns. */
  lanternMs: number;
  /** Drop targets that are down. */
  down: boolean[];
  /** Top lanes that are lit. */
  lanes: boolean[];
  /** Milliseconds of ball save left. */
  saveMs: number;
  over: boolean;
}

export interface Table {
  readonly state: Readonly<TableState>;
  /** Something scored: `bumper`, `sling`, `spinner`, `target:<i>`, `lane:<i>` or `lock`. */
  hit(id: string): TableEvent[];
  /** The ball left the plunger; a fresh ball starts its save timer. */
  launch(): void;
  /** A ball fell down the drain. */
  drain(): TableEvent[];
  tick(ms: number): TableEvent[];
  reset(): void;
}

export const POINTS = { bumper: 100, sling: 10, spinner: 25, target: 50, lane: 100, lantern: 500, lanes: 300, lock: 250, multiball: 1000 };

const fresh = (): TableState => ({
  score: 0,
  ball: 1,
  ballsLeft: BALLS,
  inPlay: 1,
  locked: 0,
  multiball: false,
  mult: 1,
  lanternMs: 0,
  down: Array.from({ length: BANK }, () => false),
  lanes: Array.from({ length: LANE_COUNT }, () => false),
  saveMs: 0,
  over: false,
});

export function createTable(): Table {
  let s = fresh();
  /** The ball in the plunger lane has not been launched yet (so the save is not running). */
  let waiting = true;

  const score = (base: number): number => {
    const pts = base * s.mult * (s.multiball ? 2 : 1);
    s.score += pts;
    return pts;
  };
  const raise = (): void => {
    s.mult = Math.min(MULT_CAP, s.mult + 1);
  };

  return {
    get state() {
      return s;
    },
    reset() {
      s = fresh();
      waiting = true;
    },
    launch() {
      if (waiting) {
        waiting = false;
        s.saveMs = SAVE_MS;
      }
    },
    hit(id) {
      const ev: TableEvent[] = [];
      if (s.over) return ev;
      const [kind, arg] = id.split(':');
      const i = Number(arg);
      if (kind === 'bumper') score(POINTS.bumper * (s.lanternMs > 0 ? 2 : 1));
      else if (kind === 'sling') score(POINTS.sling);
      else if (kind === 'spinner') score(POINTS.spinner);
      else if (kind === 'target' && i >= 0 && i < BANK && !s.down[i]) {
        s.down[i] = true;
        score(POINTS.target);
        if (s.down.every(Boolean)) {
          s.down.fill(false);
          s.lanternMs = LANTERN_MS;
          raise();
          ev.push({ type: 'lantern', points: score(POINTS.lantern) });
        }
      } else if (kind === 'lane' && i >= 0 && i < LANE_COUNT) {
        if (!s.lanes[i]) score(POINTS.lane);
        s.lanes[i] = true;
        if (s.lanes.every(Boolean)) {
          s.lanes.fill(false);
          raise();
          ev.push({ type: 'lanes', points: score(POINTS.lanes) });
        }
      } else if (kind === 'lock' && !s.multiball) {
        s.locked += 1;
        ev.push({ type: 'lock', points: score(POINTS.lock) });
        if (s.locked >= 2) {
          // Both held balls are let go, and the one that just arrived with them.
          s.locked = 0;
          s.multiball = true;
          s.inPlay += 1;
          ev.push({ type: 'multiball', points: score(POINTS.multiball) });
        }
      }
      return ev;
    },
    drain() {
      if (s.over) return [];
      if (s.inPlay > 1) {
        s.inPlay -= 1;
        if (s.inPlay === 1 && s.multiball) {
          s.multiball = false;
          return [{ type: 'multiballEnd' }];
        }
        return [];
      }
      if (s.saveMs > 0) {
        // The same ball goes back to the plunger; it is a relaunch, not a fresh ball.
        s.saveMs = 0;
        return [{ type: 'ballSave' }];
      }
      s.ballsLeft -= 1;
      s.mult = 1;
      s.multiball = false;
      s.lanternMs = 0;
      s.saveMs = 0;
      if (s.ballsLeft <= 0) {
        s.over = true;
        s.inPlay = 0;
        return [{ type: 'over' }];
      }
      s.ball += 1;
      s.inPlay = 1;
      waiting = true;
      return [{ type: 'ball' }];
    },
    tick(ms) {
      const ev: TableEvent[] = [];
      if (s.saveMs > 0) {
        s.saveMs = Math.max(0, s.saveMs - ms);
        if (s.saveMs === 0) ev.push({ type: 'saveEnd' });
      }
      if (s.lanternMs > 0) s.lanternMs = Math.max(0, s.lanternMs - ms);
      return ev;
    },
  };
}
