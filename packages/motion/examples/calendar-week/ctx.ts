// Shared context, spring transitions and the actions the calendar parts call
import type { MotionScope } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { Ev } from './data.ts';

export type View = 'day' | 'week' | 'agenda';

export interface Ctx {
  live: Live;
  scope: MotionScope;
  /** The piece's root, the scope of its layout animations. */
  root: HTMLElement;
  /** A card: no gestures, no controls. */
  preview: boolean;
  signal: AbortSignal;
}

/** The one slot every root-wide layout animation shares, so a newer one replaces an older one. */
export const LAYOUT = 'cw:layout';
/** Lane re-flow, pills and everything else that shifts. */
export const SPRING = { type: 'spring', visualDuration: 0.42, bounce: 0.16 } as const;
/** An event flying to its place in another view. */
export const FLIGHT = { type: 'spring', visualDuration: 0.58, bounce: 0.1 } as const;
/** A dropped card gliding into its slot, a handle snapping. */
export const SETTLE = { type: 'spring', visualDuration: 0.38, bounce: 0.22 } as const;
export const LIFT = { type: 'spring', visualDuration: 0.2, bounce: 0.3 } as const;
export const POP = { type: 'spring', visualDuration: 0.5, bounce: 0.45 } as const;

/** The actions the chrome, the press-and-hold and the card's script call. */
export interface Cal {
  readonly view: View;
  readonly day: number;
  /** Switches the view (and the day, when given): events fly to their place in the next one. */
  setView(view: View, day?: number): void;
  setDay(day: number): void;
  /** Moves an event to `day` at `start` minutes, re-flowing the columns around it. */
  move(id: number, day: number, start: number): void;
  /** Sets an event's length, springing its handle edge there. */
  resizeTo(id: number, dur: number): void;
  /** A 30-minute event, popped in; past the cap the oldest made one goes. Returns its id. */
  make(day: number, start: number): number | undefined;
  remove(id: number): void;
  /** The first free half hour of the selected day. */
  freeStart(): number;
  find(title: string, day?: number): Ev | undefined;
}
