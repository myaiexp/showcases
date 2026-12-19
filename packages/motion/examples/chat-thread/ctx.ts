// What every part of the messenger gets, and the two callbacks bubbles use to reach the rest of it
import type { MotionScope } from 'motion';
import type { Live } from '../../shared/live.ts';

export interface Ctx {
  live: Live;
  scope: MotionScope;
  /** The piece's root, the scope of its layout animations. */
  root: HTMLElement;
  /** A card: no gestures, no listeners. */
  preview: boolean;
  signal: AbortSignal;
}

/** Filled in once the thread, reactions and composer exist. */
export interface Hooks {
  reply(id: number): void;
  hold(id: number): void;
}

/** The one slot every root-wide layout animation shares, so a newer one replaces an older one. */
export const LAYOUT = 'chat:layout';
export const SPRING = { type: 'spring', visualDuration: 0.42, bounce: 0.18 } as const;
