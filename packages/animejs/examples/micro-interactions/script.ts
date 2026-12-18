// The card's scripted demo: one timeline that operates every control in turn, on a loop, with no input
import { createTimeline } from 'animejs';
import type { Chip } from './chip.ts';
import type { Download } from './download.ts';
import type { Field } from './field.ts';
import type { Like } from './like.ts';
import type { Menu } from './menu.ts';
import type { Plan } from './plan.ts';
import type { Switch } from './switches.ts';
import type { Toasts } from './toasts.ts';

export interface Controls {
  switches: Switch[];
  like: Like;
  download: Download;
  menu: Menu;
  plan: Plan;
  field: Field;
  chip: Chip;
  toasts: Toasts;
}

const LOOP = 19500;

/** Every step undoes itself later in the loop, so the board ends where it began. */
export function playScript(c: Controls) {
  const [push, digest, update] = c.switches;
  return createTimeline({ loop: true, defaults: { duration: 1 } })
    .call(() => push!.toggle(), 700)
    .call(() => update!.toggle(), 1500)
    .call(() => c.like.click(), 2500)
    .call(() => c.plan.select(1), 4000)
    .call(() => c.download.click(), 5000)
    .call(() => c.menu.click(), 6200)
    .call(() => c.plan.select(2), 7400)
    .call(() => c.menu.click(), 8800)
    .call(() => c.field.submit(), 9300)
    .call(() => c.field.type('ada@lumen.app'), 10000)
    .call(() => c.field.submit(), 11400)
    .call(() => c.chip.click(), 12600)
    .call(() => c.download.click(), 13400)
    .call(() => c.plan.select(0), 14400)
    .call(() => c.like.click(), 15200)
    .call(() => c.field.clear(), 15800)
    .call(() => digest!.toggle(), 16500)
    .call(() => digest!.toggle(), 17100)
    .call(() => c.toasts.clear(), 17600)
    .call(() => push!.toggle(), 18200)
    .call(() => update!.toggle(), 18600)
    .call(() => undefined, LOOP);
}
