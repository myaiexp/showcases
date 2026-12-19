// Music Box: the spring motor, a pure model: winding stores energy, playing spends it, tempo follows
export const CAP = 12; // energy a full spring holds
export const PER_TURN = 4; // energy one full turn of the crank stores
export const FLOOR = 24; // slowest tempo the box plays before it stops
export const TOP = 120; // tempo of a full spring
export const SPEND = 0.9; // energy spent per beat played

/** Tempo for a stored energy; 0 means the spring is spent and the box is stopped. */
export function bpmOf(energy: number): number {
  return energy > 0 ? FLOOR + (TOP - FLOOR) * Math.sqrt(Math.min(energy, CAP) / CAP) : 0;
}

export class Motor {
  energy = 0;

  /** Stores `turns` crank turns; returns the energy actually kept (a full spring takes no more). */
  wind(turns: number): number {
    const before = this.energy;
    this.energy = Math.min(CAP, before + Math.max(0, turns) * PER_TURN);
    return this.energy - before;
  }

  get bpm(): number {
    return bpmOf(this.energy);
  }

  get running(): boolean {
    return this.energy > 0;
  }

  /** Plays `dt` seconds at the current tempo: spends energy, returns the beats played. */
  step(dt: number): number {
    const beats = (this.bpm / 60) * dt;
    this.energy = Math.max(0, this.energy - beats * SPEND);
    return beats;
  }
}

/** A whole wound-up run laid out as steps of 1 / hz seconds, for a card to schedule and draw. */
export interface Track {
  hz: number;
  /** Tempo held over step i (0 before the first wind and after the stop). */
  bpm: number[];
  /** Energy stored at the start of step i, once the crank's turn has been added. */
  energy: number[];
  /** Beats played by the start of step i (length bpm.length + 1). */
  beats: number[];
  /** First time the box plays, or null. */
  startAt: number | null;
  /** When the spring runs out, or null if it is still running at the end. */
  stopAt: number | null;
}

/** Runs the motor against `crank(t)`, the crank's cumulative turns at time t. */
export function simulate(crank: (t: number) => number, seconds: number, hz = 20): Track {
  const motor = new Motor();
  const n = Math.ceil(seconds * hz);
  const track: Track = { hz, bpm: [], energy: [], beats: [0], startAt: null, stopAt: null };
  let prev = crank(0);
  for (let i = 0; i < n; i++) {
    const t = i / hz;
    const turns = crank(t);
    motor.wind(turns - prev);
    prev = turns;
    const bpm = motor.bpm;
    if (bpm > 0 && track.startAt === null) track.startAt = t;
    track.bpm.push(bpm);
    track.energy.push(motor.energy);
    track.beats.push(track.beats[i]! + motor.step(1 / hz));
    if (track.startAt !== null && track.stopAt === null && !motor.running) track.stopAt = (i + 1) / hz;
  }
  return track;
}

/** Beats played by time t: exact within a step, since the tempo is held constant over it. */
export function beatsAt(track: Track, t: number): number {
  const x = Math.max(0, t * track.hz);
  const i = Math.min(track.bpm.length - 1, Math.floor(x));
  return track.beats[i]! + (track.bpm[i]! / 60) * ((Math.min(x, track.bpm.length) - i) / track.hz);
}
