// What every watch app hands back to the home screen, and what it is given
import type { MotionScope } from 'motion';
import type { Live } from '../../shared/live.ts';

export interface AppEnv {
  live: Live;
  /** The piece's one scope: gestures go through `scope.run`. */
  scope: MotionScope;
  /** A card: no gestures, no controls. */
  preview: boolean;
  /** Removes listeners that are not Motion gestures. */
  signal: AbortSignal;
}

export interface AppView {
  /** The app's content, built once and re-attached each time the app opens. */
  el: HTMLElement;
  /** Plays the intro. Called once the app has grown to fill the face. */
  enter(): void;
  /** Called as the app starts to close. */
  leave(): void;
  /** Scripted use for the card (the timer sets and starts itself). */
  demo?(): void;
}

export const NS = 'http://www.w3.org/2000/svg';
