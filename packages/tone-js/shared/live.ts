// Live showcases: wait for card renders, sync visuals with Draw, unlock audio on a gesture
import * as Tone from 'tone';
import { resetGlobals } from './globals.ts';
import { idle } from './render.ts';
import type { Show } from './stage.ts';

export interface Live {
  /** Runs `fn` when audio `time` is heard (Tone.Draw). */
  show: Show;
  /** Starts the AudioContext. Call it inside the gesture's handler, before any await. */
  unlock(): Promise<void>;
  /** True once the context runs. */
  readonly unlocked: boolean;
  /** Cancels Draw callbacks and puts the Transport and Destination back. Dispose nodes first. */
  dispose(): void;
}

/**
 * Waits for queued card renders to finish (one may hold Tone's global context, and nodes built
 * now would land in it), then returns the live helpers, or null if `signal` aborted meanwhile.
 */
export async function openLive(signal: AbortSignal): Promise<Live | null> {
  await idle();
  if (signal.aborted) return null;
  let disposed = false;
  return {
    show: (time, fn) => {
      if (!disposed) Tone.getDraw().schedule(fn, time);
    },
    unlock: async () => {
      if (Tone.getContext().state !== 'running') await Tone.start();
    },
    get unlocked() {
      return Tone.getContext().state === 'running';
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      resetGlobals();
    },
  };
}
