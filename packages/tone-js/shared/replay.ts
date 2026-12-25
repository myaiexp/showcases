// Silent showcase cards: render a scripted performance offline, then replay its cues and sound
import { disposeAll } from './dispose.ts';
import { rms, smoothedSpectrum, type Ears } from './fft.ts';
import { renderOffline } from './render.ts';
import type { Show } from './stage.ts';

export type { Show } from './stage.ts';

export interface Replay {
  /** Length of the loop: the rendered performance. */
  readonly seconds: number;
  /** The rendered sound at the replay clock: waveform, spectrum and level, mono. */
  readonly ears: Ears;
  /** Call once per animation frame: advances the clock, fires due cues, returns seconds into the loop. */
  tick(): number;
}

export interface PreviewOptions<G> {
  seconds: number;
  channels?: 1 | 2;
  signal: AbortSignal;
  /** Creates the piece's nodes inside the offline context. May await (Reverb.ready). */
  build(): G | Promise<G>;
  /**
   * Schedules the whole scripted performance from offline time 0. Starts the offline Transport
   * itself if it uses one; the render ends at `seconds`, so nothing needs stopping. Every
   * `show(time, fn)` becomes a cue fired when the replay reaches `time`; `g` is disposed by
   * then, so cues touch only the view.
   */
  perform(g: G, show: Show): void;
  /** Defaults to disposeAll(g). */
  dispose?(g: G): void;
  /**
   * Resets the piece's scene at a loop wrap. Runs after the old pass's last cues and before the
   * new pass's first, so the reset cannot erase what those first cues drew.
   */
  onLoop?(): void;
}

interface Cue {
  time: number;
  fn: () => void;
}

const WAVE = 1024;
const FFT_IN = 2048;

/**
 * Renders the performance through the queued offline renderer and returns a looping replay
 * of it, or null when `signal` aborted first.
 */
export async function renderPreview<G>(o: PreviewOptions<G>): Promise<Replay | null> {
  const cues: Cue[] = [];
  let built: G | undefined;
  let audio;
  try {
    audio = await renderOffline(
      async () => {
        built = await o.build();
        o.perform(built, (time, fn) => cues.push({ time, fn }));
      },
      o.seconds,
      o.channels ?? 2,
      o.signal,
    );
  } finally {
    if (built !== undefined) (o.dispose ?? disposeAll)(built);
  }
  if (!audio || o.signal.aborted) return null;
  cues.sort((a, b) => a.time - b.time);

  // Mono mix, as a live analyser hears it.
  const { channels, sampleRate } = audio;
  const mono = new Float32Array(channels[0]!.length);
  for (const ch of channels) for (let i = 0; i < mono.length; i++) mono[i] = mono[i]! + ch[i]! / channels.length;

  const wave = new Float32Array(WAVE);
  const fftIn = new Float32Array(FFT_IN);
  const smooth = smoothedSpectrum(FFT_IN / 2);
  let spectrum: Float32Array = new Float32Array(FFT_IN / 2).fill(-Infinity);
  let sample = 0;
  let spectrumAt = -1;
  /** Copies the `into.length` samples ending at the current position, zero-padded at the start. */
  const windowAt = (into: Float32Array): Float32Array => {
    const start = sample - into.length;
    if (start >= 0) into.set(mono.subarray(start, sample));
    else {
      into.fill(0);
      into.set(mono.subarray(0, sample), -start);
    }
    return into;
  };

  const ears: Ears = {
    sampleRate,
    waveform: () => wave,
    spectrum: () => {
      // Computed at most once per tick, so smoothing runs per frame like the analyser's.
      if (spectrumAt !== sample) {
        spectrum = smooth(windowAt(fftIn));
        spectrumAt = sample;
      }
      return spectrum;
    },
    level: () => rms(wave),
  };

  const t0 = performance.now();
  let pass = 0;
  let next = 0;
  return {
    seconds: o.seconds,
    ears,
    tick() {
      const elapsed = (performance.now() - t0) / 1000;
      const loop = Math.floor(elapsed / o.seconds);
      if (loop !== pass) {
        // Finish the pass that just ended, then start the scene and the cues over.
        while (next < cues.length) cues[next++]!.fn();
        o.onLoop?.();
        next = 0;
        pass = loop;
      }
      const time = elapsed - loop * o.seconds;
      while (next < cues.length && cues[next]!.time <= time) cues[next++]!.fn();
      sample = Math.min(mono.length, Math.floor(time * sampleRate));
      windowAt(wave);
      return time;
    },
  };
}
