// What every part of the wallet gets: the tracker, the gesture scope, a signal, card or not
import type { MotionScope } from 'motion';
import type { Live } from '../../shared/live.ts';

export interface Ctx {
  live: Live;
  scope: MotionScope;
  signal: AbortSignal;
  /** A card: no gestures, no listeners, no controls. */
  preview: boolean;
}

/** A finished stand-in: stored on a slot, it stops the animation already there so a gesture owns the value. */
export const IDLE = { stop: (): void => undefined, finished: Promise.resolve() };
