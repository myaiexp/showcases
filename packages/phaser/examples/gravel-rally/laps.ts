// Gravel Rally laps: ordered gates, lap and split times, ghost race, score
import { createRecorder, sample, type GhostLap, type Pose, type Recorder } from './ghost.ts';
import { GATES, type Track } from './track.ts';

export const LAPS = 3;
/** The stored best is higher-is-better: this many milliseconds minus the race time. */
export const SCORE_BASE = 1_000_000;
export const scoreOf = (ms: number): number => Math.max(0, SCORE_BASE - Math.round(ms));
export const timeOf = (score: number): number => SCORE_BASE - score;

/** 83.456 s -> "1:23.45". */
export function clock(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest < 10 ? '0' : ''}${rest.toFixed(2)}`;
}

/** A split against the ghost: "-0.42" (ahead) or "+0.31". */
export const signed = (d: number): string => `${d < 0 ? '-' : '+'}${Math.abs(d).toFixed(2)}`;

export type RaceEvent =
  | { kind: 'start' }
  | { kind: 'gate'; gate: number; time: number; delta: number | null }
  | { kind: 'lap'; lap: number; time: number; delta: number | null; best: boolean }
  | { kind: 'finish'; total: number };

export interface Race {
  readonly track: Track;
  /** The race clock, s, advanced by `update`. */
  time: number;
  started: boolean;
  finished: boolean;
  /** Lap in progress, 1-based (0 before the start line). */
  lap: number;
  lapStart: number;
  /** The gate the car must cross next (0 is the line). */
  next: number;
  lastS: number;
  times: number[];
  /** Clock at each gate of the lap in progress. */
  splits: number[];
  /** The best lap so far (carried in from before, or driven now): the ghost to race. */
  ghost: GhostLap | null;
  recorder: Recorder;
}

export function newRace(track: Track, startS: number, ghost: GhostLap | null, recorder: Recorder = createRecorder()): Race {
  recorder.reset();
  return {
    track,
    time: 0,
    started: false,
    finished: false,
    lap: 0,
    lapStart: 0,
    next: 0,
    lastS: startS,
    times: [],
    splits: [],
    ghost,
    recorder,
  };
}

/** Seconds into the current lap (0 before the start). */
export const lapTime = (r: Race): number => (r.started ? r.time - r.lapStart : 0);

export const totalTime = (r: Race): number => r.times.reduce((a, b) => a + b, 0);

/** The ghost's pose now, or false when there is none to show. */
export function ghostPose(r: Race, out: Pose): boolean {
  return r.ghost !== null && r.started && !r.finished && sample(r.ghost, lapTime(r), out);
}

const events: RaceEvent[] = [];

/**
 * Advances the race clock by `dt` and tells it where the car is (arc length `s` and pose).
 * A gate counts only when it is the next one in order and the car passes it forwards; skipping
 * ahead, driving backwards over it or cutting across the forest scores nothing. The returned
 * array is reused by the next call.
 */
export function update(r: Race, dt: number, s: number, x: number, y: number, a: number): RaceEvent[] {
  events.length = 0;
  if (r.finished) return events;
  r.time += dt;
  const len = r.track.length;
  let move = s - r.lastS;
  move -= Math.round(move / len) * len;
  if (move > 0 && move < len / 8) {
    const g = r.track.gates[r.next]!;
    let ahead = g.s - r.lastS;
    ahead -= Math.floor(ahead / len) * len;
    if (ahead <= move) cross(r, r.next, r.time - dt + dt * (ahead / move));
  }
  r.lastS = s;
  if (r.started && !r.finished) r.recorder.push(lapTime(r), x, y, a);
  return events;
}

function cross(r: Race, gate: number, at: number): void {
  if (!r.started) {
    r.started = true;
    r.lap = 1;
    r.lapStart = at;
    r.next = 1;
    r.recorder.reset();
    events.push({ kind: 'start' });
    return;
  }
  const t = at - r.lapStart;
  if (gate !== 0) {
    r.splits.push(t);
    const g = r.ghost?.splits[gate - 1];
    events.push({ kind: 'gate', gate, time: t, delta: g === undefined ? null : t - g });
    r.next = (gate + 1) % GATES;
    return;
  }
  const delta = r.ghost ? t - r.ghost.time : null;
  const best = r.ghost === null || t < r.ghost.time;
  r.times.push(t);
  if (best) r.ghost = r.recorder.freeze(t, r.splits);
  events.push({ kind: 'lap', lap: r.lap, time: t, delta, best });
  r.splits = [];
  r.next = 1;
  if (r.lap >= LAPS) {
    r.finished = true;
    events.push({ kind: 'finish', total: totalTime(r) });
    return;
  }
  r.lap++;
  r.lapStart = at;
  r.recorder.reset();
}
