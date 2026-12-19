// A press with spring feedback: the target dips while held, springs back, and `action` runs on a completed press
import { press, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';

const DIP = { type: 'spring', visualDuration: 0.18, bounce: 0.1 } as const;
const BACK = { type: 'spring', visualDuration: 0.35, bounce: 0.4 } as const;

export interface TapDeps {
  scope: ReturnType<typeof scopeMotion>;
  live: Live;
}

/**
 * `key` names the slot the dip runs on. `target` is what dips (an icon inside a shared-layout
 * button, never the button itself). `skip` lets a press that started on a nested control through.
 */
export function tap(
  d: TapDeps,
  el: HTMLElement,
  key: string,
  action: () => void,
  opts: { target?: Element | null; depth?: number; skip?: (e: Event) => boolean } = {},
): void {
  const target = opts.target === undefined ? el : opts.target;
  d.scope.run(() => {
    press(el, (_el, start) => {
      if (opts.skip?.(start)) return undefined;
      if (target) d.live.slot(key).animate(target, { scale: opts.depth ?? 0.9 }, DIP);
      return (_e, info) => {
        if (target) d.live.slot(key).animate(target, { scale: 1 }, BACK);
        if (info.success) action();
      };
    });
  });
}
