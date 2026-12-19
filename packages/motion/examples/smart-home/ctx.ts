// What every part of the panel gets: the tracker, the gesture scope, an abort signal and whether it is a card
import type { MotionScope } from 'motion';
import type { Live } from '../../shared/live.ts';

export interface Ctx {
  live: Live;
  scope: MotionScope;
  signal: AbortSignal;
  /** A card: no gestures, no listeners. */
  preview: boolean;
  /** Called when a hand takes over a control: stops the running scene. */
  interrupt(): void;
  /** Calls `fn` whenever `el` changes size. The observers are disconnected last, after the scope is cancelled. */
  observe(el: Element, fn: () => void): void;
}
