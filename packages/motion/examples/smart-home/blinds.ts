// The blinds: a window with a curtain that follows a spring, opened and closed by dragging a cord
import { drag, mapValue, motionValue, styleEffect } from 'motion';
import type { Ctx } from './ctx.ts';
import { BLINDS } from './icons.ts';
import { pct } from './model.ts';
import { derive, linkAxis, type RoomValues } from './values.ts';

/** The cord handle's height in px: the same as .sh-pull in style.css. */
const PULL = 20;

/** Builds the blinds into `parent`. Pulling the cord down lowers the curtain. */
export function buildBlinds(parent: HTMLElement, r: RoomValues, ctx: Ctx): void {
  const { live } = ctx;
  parent.innerHTML = `
    <div class="sh-win"><div class="sh-sky"></div><div class="sh-curtain"></div><i class="sh-bar-top"></i></div>
    <div class="sh-cord"><div class="sh-cord-track"><i class="sh-cord-line"></i><button class="sh-pull" type="button" aria-label="${r.def.name} blinds cord"></button></div></div>
    <div class="sh-bl-foot">${BLINDS}<output class="sh-out">${pct(r.open.get())} open</output></div>`;
  const sky = parent.querySelector<HTMLElement>('.sh-sky')!;
  const curtain = parent.querySelector<HTMLElement>('.sh-curtain')!;
  const track = parent.querySelector<HTMLElement>('.sh-cord-track')!;
  const line = parent.querySelector<HTMLElement>('.sh-cord-line')!;
  const pull = parent.querySelector<HTMLElement>('.sh-pull')!;
  const out = parent.querySelector<HTMLElement>('.sh-out')!;

  const y = motionValue(0);
  const range = motionValue(60);
  // The curtain covers what is not open; the daylight behind it follows how far the curtain has risen.
  const drop = derive(live, () => 1 - Math.min(1, Math.max(0, r.view.get())));
  const dusk = mapValue(r.view, [0, 0.4, 1], ['#161b2c', '#4b78a8', '#a9dcff']);
  const cord = derive(live, () => (y.get() + PULL / 2) / (range.get() + PULL));
  live.onDispose(styleEffect(curtain, { scaleY: drop }));
  live.onDispose(styleEffect(sky, { backgroundColor: dusk }));
  live.onDispose(styleEffect(line, { scaleY: cord }));
  live.onDispose(styleEffect(pull, { y }));
  live.onDispose(r.open.on('change', (o) => (out.textContent = `${pct(o)} open`)));
  live.onDispose(() => [y, range, dusk].forEach((v) => v.destroy()));
  linkAxis(y, r.open, range, live);

  const measure = (): void => range.set(Math.max(0, track.clientHeight - pull.offsetHeight));
  ctx.observe(track, measure);
  measure();
  if (ctx.preview) return;

  // Elastic past either end, and a flick carries on with momentum before it settles.
  ctx.scope.run(() => {
    drag(pull, {
      axis: 'y',
      constraints: track,
      elastic: 0.3,
      transition: { power: 0.5, timeConstant: 260, bounceStiffness: 320, bounceDamping: 22 },
      onStart: () => ctx.interrupt(),
    });
  });
}
