// Shared types and helpers: the iframe Motion, its document, tracker, state
import type * as MotionApi from 'motion';
import type { Live } from '../../shared/live.ts';
import type { DeliveryId } from './data.ts';
import type { Line, StepName } from './logic.ts';

/** The iframe's own copy of Motion (same API as the page's). */
export type MotionLib = typeof MotionApi;

/** A Motion scope: holds the gestures, and cancel() stops them. */
export type Scope = ReturnType<MotionLib['scopeMotion']>;

export interface State {
  step: StepName;
  lines: Line[];
  delivery: DeliveryId;
  /** Counts finished orders: seeds the order number. */
  orders: number;
}

export interface Env {
  M: MotionLib;
  doc: Document;
  live: Live;
  scope: Scope;
  state: State;
  preview: boolean;
  /** Called after the cart or the delivery choice changed: summary and buttons catch up. */
  changed: () => void;
}

export const SPRING = { type: 'spring', visualDuration: 0.45, bounce: 0.2 } as const;
export const SOFT = { type: 'spring', visualDuration: 0.5, bounce: 0.1 } as const;

/** A required child: throws when the markup lacks it, which would be a bug here. */
export function q<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error('checkout-flow: missing ' + selector);
  return found;
}

export const qa = <T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] => [...root.querySelectorAll<T>(selector)];

/** Sets the text of every `[data-bind="key"]` under `root`. */
export function bindText(root: ParentNode, key: string, text: string): void {
  for (const e of qa(root, '[data-bind="' + key + '"]')) e.textContent = text;
}
