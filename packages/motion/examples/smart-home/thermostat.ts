// The thermostat: an svgEffect arc, a rolling number, and - / + buttons that speed up while held
import { mapValue, press, styleEffect, svgEffect } from 'motion';
import type { Ctx } from './ctx.ts';
import { MODE_ICONS } from './icons.ts';
import { arcProgress, HOLD_BEFORE_REPEAT, REPEAT_EVERY, thermoMode, TEMP_MAX, TEMP_MIN, type Mode } from './model.ts';
import { derive, nudge, type RoomValues } from './values.ts';

// A 240 degree arc from lower left over the top to lower right, in a 160 x 100 box.
const ARC = 'M41.9 80 A44 44 0 1 1 118.1 80';
const LABEL: Record<Mode, string> = { heating: 'Heating', cooling: 'Cooling', holding: 'Holding' };

/** Builds the thermostat into `parent`. */
export function buildThermostat(parent: HTMLElement, r: RoomValues, ctx: Ctx): void {
  const { live } = ctx;
  parent.innerHTML = `
    <div class="sh-mode"></div>
    <div class="sh-dial">
      <svg viewBox="0 0 160 100" aria-hidden="true"><path class="sh-arc-bg" d="${ARC}"/><path class="sh-arc" d="${ARC}"/></svg>
      <div class="sh-temp" role="status" aria-label="${r.def.name} thermostat"><b>${r.temp.get().toFixed(1)}</b><i>&deg;C</i></div>
    </div>
    <div class="sh-steps">
      <button class="sh-step" type="button" data-dir="-1" aria-label="Cooler"><span>&minus;</span></button>
      <button class="sh-step" type="button" data-dir="1" aria-label="Warmer"><span>+</span></button>
    </div>`;
  const mode = parent.querySelector<HTMLElement>('.sh-mode')!;
  const arc = parent.querySelector<SVGPathElement>('.sh-arc')!;
  const num = parent.querySelector<HTMLElement>('.sh-temp b')!;
  const dial = parent.querySelector<HTMLElement>('.sh-temp')!;

  // The arc draws from the rolling number, so it grows with the digits; its colour maps from the same value.
  const drawn = derive(live, () => arcProgress(r.shown.get()));
  const stroke = mapValue(r.shown, [TEMP_MIN, 20, 23, TEMP_MAX], ['#6ab7ff', '#7be3d0', '#ffb454', '#ff6b5a']);
  live.onDispose(svgEffect(arc, { pathLength: drawn, stroke }));
  live.onDispose(styleEffect(dial, { color: stroke }));
  live.onDispose(() => stroke.destroy());
  live.onDispose(r.shown.on('change', (t) => (num.textContent = t.toFixed(1))));

  let shownMode: Mode | undefined;
  const showMode = (): void => {
    const m = thermoMode(r.temp.get(), r.def.ambient);
    if (m === shownMode) return;
    shownMode = m;
    mode.innerHTML = `${MODE_ICONS[m]}<span>${LABEL[m]}</span>`;
    mode.dataset.mode = m;
  };
  live.onDispose(r.temp.on('change', showMode));
  showMode();
  if (ctx.preview) return;

  // A press steps once at once; held past HOLD_BEFORE_REPEAT it repeats, and the step grows with the repeat count.
  const step = (btn: HTMLElement, dir: 1 | -1, repeats: number): void => {
    ctx.interrupt();
    nudge(r, dir, repeats);
    live.slot(`th-${r.def.id}:pop`).animate(num, { scale: [1.14, 1] }, { type: 'spring', bounce: 0.4, visualDuration: 0.3 });
    if (repeats === 0) live.slot(`th-${r.def.id}:${dir}`).animate(btn, { scale: 0.9 }, { type: 'spring', bounce: 0.2, visualDuration: 0.15 });
  };
  ctx.scope.run(() => {
    for (const btn of parent.querySelectorAll<HTMLElement>('.sh-step')) {
      const dir = Number(btn.dataset.dir) as 1 | -1;
      press(
        btn,
        (el) => {
          step(el as HTMLElement, dir, 0);
          return {
            onRepeat: (n) => step(btn, dir, n),
            onComplete: () => live.slot(`th-${r.def.id}:${dir}`).animate(btn, { scale: 1 }, { type: 'spring', bounce: 0.5, visualDuration: 0.3 }),
          };
        },
        { hold: HOLD_BEFORE_REPEAT, repeat: REPEAT_EVERY },
      );
    }
  });
}
