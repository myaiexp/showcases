// Grain Field audio: two grain players over one recording (and its reversed copy), a tape player, delay, reverb, limiter
import * as Tone from 'tone';
import { overlapFor, START_OFFSET } from './grains.ts';

export const FINGERS = 2;
const LEVEL = 0.9;
/** Grain size changes smaller than this ratio are not sent: each one adds an event to the player's clock. */
const GRAIN_STEP = 1.04;

export interface Aim {
  /** Window on the buffer the player now reads (already mirrored when reversed), in seconds. */
  loopStart: number;
  loopEnd: number;
  grain: number;
  rate: number;
  /** Cents. */
  detune: number;
  /** -1..1. */
  pan: number;
}

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** Captured in build(): the card's performance schedules on it. */
  readonly transport: ReturnType<typeof Tone.getTransport>;
  /** Length of the recording in seconds. */
  readonly duration: number;
  /** Lets finger `i`'s grains sound (starts its player when it is not running). */
  press(i: number, time: number): void;
  /** Points finger `i`'s player at a window, grain size, speed and pitch. */
  aim(i: number, a: Aim): void;
  lift(i: number, time: number): void;
  /** Stops a lifted finger's idle player so it stops scheduling grains. */
  park(i: number, time: number): void;
  /** Swaps both players onto the reversed copy (true) or the forward recording. */
  setReverse(on: boolean): void;
  /** Plays the forward recording as it was made, from `offset` seconds, or stops it. */
  tape(on: boolean, offset: number, time: number): void;
  dispose(): void;
}

interface Hand {
  player: Tone.GrainPlayer;
  amp: Tone.Gain;
  pan: Tone.Panner;
  running: boolean;
  held: boolean;
  grain: number;
}

/** Creates every node the piece will ever use from the recording's channels. Awaits the reverb's impulse. */
export async function build(channels: Float32Array[]): Promise<Engine> {
  const transport = Tone.getTransport();
  const forward = Tone.ToneAudioBuffer.fromArray(channels);
  // slice() copies; reverse then flips that copy in place and leaves the forward buffer alone.
  const backward = forward.slice(0);
  backward.reverse = true;

  const out = new Tone.Limiter(-1).toDestination();
  const reverb = new Tone.Reverb({ decay: 3.6, preDelay: 0.02, wet: 0.38 });
  const echo = new Tone.FeedbackDelay({ delayTime: 0.34, feedback: 0.36, wet: 0.24 });
  const bus = new Tone.Gain(1);
  bus.chain(echo, reverb, out);
  try {
    await reverb.ready;
  } catch (err) {
    bus.dispose();
    echo.dispose();
    reverb.dispose();
    out.dispose();
    forward.dispose();
    backward.dispose();
    throw err;
  }

  const hands: Hand[] = Array.from({ length: FINGERS }, (_, i) => {
    const player = new Tone.GrainPlayer({ loop: true, grainSize: 0.15, overlap: overlapFor(0.15), playbackRate: 1 });
    player.buffer.dispose();
    player.buffer = forward;
    const amp = new Tone.Gain(0);
    const pan = new Tone.Panner(i === 0 ? -0.35 : 0.35);
    player.chain(amp, pan, bus);
    return { player, amp, pan, running: false, held: false, grain: 0 };
  });

  const tapeGain = new Tone.Gain(0.55).connect(bus);
  const tape = new Tone.Player(forward).connect(tapeGain);
  tape.autostart = false;

  return {
    out,
    transport,
    duration: forward.duration,
    press(i, time) {
      const h = hands[i]!;
      h.held = true;
      if (!h.running) {
        h.player.start(time, START_OFFSET);
        h.running = true;
      }
      h.amp.gain.cancelScheduledValues(time);
      h.amp.gain.rampTo(LEVEL, 0.05, time);
    },
    aim(i, a) {
      const h = hands[i]!;
      const p = h.player;
      p.loopStart = a.loopStart;
      p.loopEnd = a.loopEnd;
      p.detune = a.detune;
      h.pan.pan.rampTo(a.pan, 0.05);
      if (Math.abs(Math.log(a.grain / (h.grain || 1))) > Math.log(GRAIN_STEP) || p.playbackRate !== a.rate) {
        h.grain = a.grain;
        p.overlap = overlapFor(a.grain);
        p.playbackRate = a.rate;
        p.grainSize = a.grain;
      }
    },
    lift(i, time) {
      const h = hands[i]!;
      h.held = false;
      h.amp.gain.cancelScheduledValues(time);
      h.amp.gain.rampTo(0, 0.2, time);
    },
    park(i, time) {
      const h = hands[i]!;
      if (h.held || !h.running) return;
      h.player.stop(time);
      h.running = false;
    },
    setReverse(on) {
      for (const h of hands) h.player.buffer = on ? backward : forward;
    },
    tape(on, offset, time) {
      if (tape.state === 'started') tape.stop(time);
      if (on) tape.start(time + 0.005, Math.min(Math.max(0, offset), forward.duration - 0.05));
    },
    dispose() {
      for (const h of hands) {
        h.player.buffer = new Tone.ToneAudioBuffer();
        h.player.dispose();
        h.amp.dispose();
        h.pan.dispose();
      }
      tape.dispose();
      tapeGain.dispose();
      bus.dispose();
      echo.dispose();
      reverb.dispose();
      out.dispose();
      forward.dispose();
      backward.dispose();
    },
  };
}
