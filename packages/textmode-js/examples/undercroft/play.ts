// The run's pacing: who moves when (autopilot, a walk to a tapped cell, a held d-pad), and new runs
import { idx, type Point } from './dungeon.ts';
import { monsterAt, restart, say, step, wait, type Game } from './game.ts';
import { createPilot, pathTo } from './pilot.ts';

export interface PlayHooks {
  descend(): void;
  death(): void;
  restart(): void;
}

/** After this long without input in the full view, the autopilot takes the torch again. */
const IDLE_MS = 30000;
const AUTO_MS = 120;
const WALK_MS = 70;
const HOLD_MS = 150;
const REST_MS = 5200;

export interface Play {
  /** True while the autopilot is playing. */
  auto: boolean;
  /** A direction held on the d-pad: repeats every few frames. */
  held: Point | null;
  /** Ignore everything until this time (the new floor's banner is showing). */
  pause(until: number): void;
  tick(now: number): void;
  /** One step, strike or (0, 0) wait, by the reader. */
  press(dx: number, dy: number, now: number): void;
  /** Walks to the map cell (x, y), one step a turn, stopping when a wanderer comes into view. */
  walkTo(x: number, y: number, now: number): void;
  /** The reader asks for a new run (after death). */
  again(now: number): void;
}

export function createPlay(g: Game, hooks: PlayHooks, opts: { autoStart: boolean; seed: number }): Play {
  const pilot = createPilot();
  let path: Point[] = [];
  let nextAt = 0;
  let pausedUntil = 0;
  let lastInput = 0;
  let deadAt = -1;
  let seed = opts.seed;

  const settle = (depth: number, now: number): void => {
    if (g.depth !== depth) {
      path = [];
      hooks.descend();
    }
    if (g.dead && deadAt < 0) {
      deadAt = now;
      path = [];
      hooks.death();
    }
  };
  const act = (dx: number, dy: number, now: number): boolean => {
    const depth = g.depth;
    const moved = dx === 0 && dy === 0 ? wait(g) : step(g, dx, dy);
    settle(depth, now);
    return moved;
  };
  const newRun = (now: number): void => {
    restart(g, ++seed);
    deadAt = -1;
    path = [];
    hooks.restart();
    nextAt = now + 900;
  };

  const play: Play = {
    auto: opts.autoStart,
    held: null,
    pause: (until) => void (pausedUntil = until),
    tick(now) {
      if (g.dead) {
        if (deadAt >= 0 && play.auto && now - deadAt > REST_MS) newRun(now);
        return;
      }
      if (!play.auto && lastInput > 0 && now - lastInput > IDLE_MS && !play.held) {
        play.auto = true;
        say(g, 'The torch drifts on alone.');
      }
      if (now < nextAt || now < pausedUntil) return;
      if (play.held) {
        act(play.held.x, play.held.y, now);
        nextAt = now + HOLD_MS;
      } else if (path.length > 0) {
        const to = path[0]!;
        if (path.length > 1 && monsterAt(g, to.x, to.y)) path = [];
        else {
          const moved = act(to.x - g.x, to.y - g.y, now);
          path.shift();
          if (!moved || g.alarm) path = [];
        }
        nextAt = now + WALK_MS;
      } else if (play.auto) {
        const to = pilot.next(g);
        if (to) act(to.x - g.x, to.y - g.y, now);
        else act(0, 0, now);
        nextAt = now + AUTO_MS;
      }
    },
    press(dx, dy, now) {
      play.auto = false;
      lastInput = now;
      path = [];
      nextAt = now + 260;
      if (!g.dead) act(dx, dy, now);
    },
    walkTo(x, y, now) {
      play.auto = false;
      lastInput = now;
      if (g.dead) return;
      if (x === g.x && y === g.y) return void act(0, 0, now);
      const p = pathTo(g, { x, y });
      if (!p) return void say(g, g.seen[idx(g.floor, x, y)] ? 'Only stone there.' : 'Too dark to tell.');
      path = p.slice(0, 80);
    },
    again(now) {
      play.auto = false;
      lastInput = now;
      if (g.dead && now - deadAt > 700) newRun(now);
    },
  };
  return play;
}
