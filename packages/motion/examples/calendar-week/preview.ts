// The card script: events move, resize and appear, the view switches
import type { Cal, Ctx } from './ctx.ts';
import { TODAY } from './data.ts';

/** Each step is the piece's own action, so the card shows exactly what the full view does; no pointer is faked. */
export function runPreview(ctx: Ctx, cal: Cal): VoidFunction {
  let made: number | undefined;
  const steps: (() => void)[] = [
    () => {
      const e = cal.find('Design review');
      if (e) cal.move(e.id, 2, 14 * 60);
    },
    () => {
      const e = cal.find('Design review');
      if (e) cal.resizeTo(e.id, 150);
    },
    () => {
      made = cal.make(TODAY, 15 * 60);
    },
    () => cal.setView('day', TODAY),
    () => {
      const e = cal.find('Roadmap');
      if (e) cal.move(e.id, TODAY, 15 * 60 + 15);
    },
    () => cal.setView('agenda'),
    () => cal.setView('week'),
    () => {
      const e = cal.find('Roadmap');
      if (e) cal.move(e.id, TODAY, 11 * 60);
    },
    () => {
      const e = cal.find('Design review');
      if (e) {
        cal.resizeTo(e.id, 90);
        cal.move(e.id, 1, 11 * 60);
      }
    },
    () => {
      if (made !== undefined) cal.remove(made);
      made = undefined;
    },
  ];
  let i = 0;
  const stop = ctx.live.every(1.7, () => steps[i++ % steps.length]!());
  return stop;
}
