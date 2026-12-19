// Pointer tilt for the front card: spring rotations and a glare gradient derived from them
import { springValue, styleEffect, transformValue, type MotionValue } from 'motion';
import type { Ctx } from './ctx.ts';
import { aimAt, glareBackground, TILT_MAX } from './logic.ts';
import type { Stack } from './stack.ts';

export interface Tilt {
  /** Turns card `id` towards a point `u`, `v` (each -1..1 from its centre). */
  aim(id: string, u: number, v: number): void;
  /** Springs card `id` back flat. */
  rest(id: string): void;
}

/** Binds a spring pair and a glare to every card; outside a card, follows the pointer over `stage`. */
export function createTilt(stage: HTMLElement, stack: Stack, ctx: Ctx): Tilt {
  const { live } = ctx;
  const spring = { stiffness: 230, damping: 19 };
  const values = new Map<string, { rx: MotionValue<number>; ry: MotionValue<number> }>();
  for (const v of stack.views) {
    const rx = springValue<number>(0, spring);
    const ry = springValue<number>(0, spring);
    // The glare's gradient is a transformValue of both springs, so it trails the tilt.
    const glare = transformValue(() => glareBackground(rx.get(), ry.get()));
    live.onDispose(styleEffect(v.tilt, { rotateX: rx, rotateY: ry }));
    live.onDispose(styleEffect(Array.from(v.el.querySelectorAll<HTMLElement>('.cw-glare')), { backgroundImage: glare }));
    live.onDispose(() => [rx, ry, glare].forEach((m) => m.destroy()));
    values.set(v.id, { rx, ry });
  }
  const tilt: Tilt = {
    aim(id, u, v) {
      const m = values.get(id)!;
      m.rx.set(-v * TILT_MAX);
      m.ry.set(u * TILT_MAX);
    },
    rest(id) {
      const m = values.get(id)!;
      m.rx.set(0);
      m.ry.set(0);
    },
  };

  if (!ctx.preview) {
    const { signal } = ctx;
    const rest = (): void => tilt.rest(stack.front().id);
    // On the stage, not the window. A finger tilts the card while it is down and lets go on release.
    stage.addEventListener(
      'pointermove',
      (e) => {
        if (stack.fan.get() > 0.25) return rest();
        const r = stage.getBoundingClientRect();
        const { cw, ch } = stack.size;
        const a = aimAt(e.clientX, e.clientY, r.left + r.width / 2, r.top + ch / 2, cw / 2, ch / 2);
        tilt.aim(stack.front().id, a.u, a.v);
      },
      { signal },
    );
    stage.addEventListener('pointerleave', rest, { signal });
    for (const type of ['pointerup', 'pointercancel']) {
      stage.addEventListener(type, (e) => (e as PointerEvent).pointerType !== 'mouse' && rest(), { signal });
    }
  }
  return tilt;
}
