// The light dimmer: a tall pill whose grip you drag; brightness is a spring, the lamp glow maps from it
import { attrEffect, drag, mapValue, motionValue, styleEffect } from 'motion';
import type { Ctx } from './ctx.ts';
import { LAMP } from './icons.ts';
import { clamp01, pct } from './model.ts';
import { derive, linkAxis, type RoomValues } from './values.ts';

const KEY_STEP = 0.1;

/** Builds the dimmer into `parent`. Effects are bound first, so drag(grip) moves the grip's own `y`. */
export function buildDimmer(parent: HTMLElement, r: RoomValues, ctx: Ctx): void {
  const { live } = ctx;
  parent.innerHTML = `
    <div class="sh-halo"></div>
    <div class="sh-dim" role="slider" tabindex="0" aria-label="${r.def.name} light" aria-valuemin="0" aria-valuemax="100">
      <div class="sh-track"><div class="sh-fill"></div><div class="sh-grip"><i></i></div></div>
    </div>
    <div class="sh-dim-foot">${LAMP}<output class="sh-out">${pct(r.level.get())}</output></div>`;
  const dim = parent.querySelector<HTMLElement>('.sh-dim')!;
  const track = parent.querySelector<HTMLElement>('.sh-track')!;
  const fill = parent.querySelector<HTMLElement>('.sh-fill')!;
  const grip = parent.querySelector<HTMLElement>('.sh-grip')!;
  const halo = parent.querySelector<HTMLElement>('.sh-halo')!;
  const lamp = parent.querySelector<SVGElement>('.sh-lamp')!;
  const out = parent.querySelector<HTMLElement>('.sh-out')!;

  // Brightness drives everything it lights: the fill's height and colour, the halo, the lamp's colour and glow.
  const y = motionValue(0);
  const range = motionValue(100);
  const fillColor = mapValue(r.light, [0, 0.5, 1], ['#3d3a4a', '#c9923f', '#ffe3a3']);
  const haloOpacity = mapValue(r.light, [0, 1], [0, 1]);
  const lampColor = mapValue(r.light, [0, 1], ['#5d6073', '#ffd989']);
  const glow = derive(live, () => `drop-shadow(0 0 ${Math.round(r.light.get() * 14)}px rgba(255, 205, 120, ${(r.light.get() * 0.9).toFixed(2)}))`);
  const scaleY = derive(live, () => Math.max(0, r.light.get()));
  const now = derive(live, () => Math.round(clamp01(r.level.get()) * 100));
  live.onDispose(styleEffect(fill, { scaleY, backgroundColor: fillColor }));
  live.onDispose(styleEffect(halo, { opacity: haloOpacity }));
  live.onDispose(styleEffect(lamp as unknown as HTMLElement, { color: lampColor, filter: glow }));
  live.onDispose(styleEffect(grip, { y }));
  live.onDispose(attrEffect(dim, { ariaValuenow: now }));
  live.onDispose(r.level.on('change', (l) => (out.textContent = pct(l))));
  live.onDispose(() => {
    for (const v of [y, range, fillColor, haloOpacity, lampColor]) v.destroy();
  });
  linkAxis(y, r.level, range, live);

  const measure = (): void => range.set(Math.max(0, track.clientHeight - grip.offsetHeight));
  ctx.observe(track, measure);
  measure();
  if (ctx.preview) return;

  ctx.scope.run(() => {
    drag(grip, {
      axis: 'y',
      constraints: track,
      elastic: 0.12,
      momentum: false,
      onStart: () => {
        ctx.interrupt();
        live.slot(`dim-${r.def.id}:grip`).animate(grip, { scale: 1.06 }, { type: 'spring', bounce: 0.3, visualDuration: 0.2 });
      },
      onEnd: () => live.slot(`dim-${r.def.id}:grip`).animate(grip, { scale: 1 }, { type: 'spring', bounce: 0.45, visualDuration: 0.4 }),
    });
  });
  // Keys on the slider itself: arrows step it, the level eases there.
  dim.addEventListener(
    'keydown',
    (e) => {
      const by = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? KEY_STEP : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -KEY_STEP : 0;
      if (!by) return;
      e.preventDefault();
      e.stopPropagation();
      ctx.interrupt();
      live.slot(`dim-${r.def.id}:level`).animate(r.level, clamp01(r.level.get() + by), { type: 'spring', bounce: 0.1, visualDuration: 0.3 });
    },
    { signal: ctx.signal },
  );
}
