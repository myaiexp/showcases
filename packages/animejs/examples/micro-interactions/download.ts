// Download button: pill to progress ring (drawn with createDrawable), ring to check (morphTo), reset on click
import { createTimeline, svg, utils } from 'animejs';
import type { Ctx } from './channels.ts';

const INK = '#231f2b';
const GREEN = '#1f9d6b';
const RING_D = 56;

export interface Download {
  el: HTMLButtonElement;
  click(): void;
}

type State = 'idle' | 'busy' | 'done';

export function mountDownload(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Download {
  const el = root.querySelector<HTMLButtonElement>('.mi-dl')!;
  const wrap = el.parentElement!;
  const label = el.querySelector<HTMLElement>('.mi-dl-label')!;
  const track = el.querySelector<SVGElement>('.mi-dl-track')!;
  const svgEl = el.querySelector<SVGElement>('.mi-dl-svg')!;
  const bar = el.querySelector<SVGPathElement>('.mi-dl-bar')!;
  const target = (name: string): SVGPathElement => el.querySelector<SVGPathElement>(`[data-t="${name}"]`)!;
  const [drawn] = svg.createDrawable(bar);
  let state: State = 'idle';

  utils.set(svgEl, { opacity: 0 });
  drawn!.draw = '0 0';

  const start = (): void => {
    state = 'busy';
    el.setAttribute('aria-busy', 'true');
    // The pill's own width is the starting value, so it works at any card width.
    const full = el.offsetWidth;
    drawn!.draw = '0 0';
    ctx.ch.play(
      el,
      createTimeline({ defaults: { ease: 'outQuad' } })
        .add(label, { opacity: 0, translateY: -6, duration: 160 }, 0)
        .add(el, { width: [full, RING_D], backgroundColor: INK, duration: 520, ease: 'inOutExpo' }, 0)
        .add(svgEl, { opacity: 1, duration: 200 }, 300)
        .add(drawn!, { draw: ['0 0', '0 1'], duration: 2000, ease: 'inOutSine' }, 500)
        .add(el, { scale: [1, 1.06, 1], duration: 400, ease: 'inOutSine' }, 2500)
        .add(track, { opacity: 0, duration: 260 }, 2500)
        .add(bar, { d: svg.morphTo(target('check')), stroke: '#ffffff', duration: 620, ease: 'inOutCubic' }, 2500)
        .add(el, { backgroundColor: GREEN, duration: 420 }, 2500)
        .call(() => {
          state = 'done';
          el.setAttribute('aria-busy', 'false');
          el.setAttribute('aria-label', 'Invoice downloaded. Press to reset');
          ctx.toast('Invoice saved', 'lumen-invoice-0412.pdf');
        }, 3200),
    );
  };

  const reset = (): void => {
    state = 'busy';
    ctx.ch.play(
      el,
      createTimeline({ defaults: { ease: 'inOutCubic' } })
        .add(bar, { d: svg.morphTo(target('ring')), duration: 480 }, 0)
        .add(drawn!, { draw: ['0 1', '0 0'], duration: 520 }, 0)
        .add(el, { backgroundColor: INK, duration: 360 }, 0)
        .add(svgEl, { opacity: 0, duration: 220 }, 380)
        .add(el, { width: [RING_D, wrap.clientWidth], duration: 560, ease: 'outExpo' }, 380)
        .add(label, { opacity: 1, translateY: [6, 0], duration: 320, ease: 'outQuad' }, 640)
        .call(() => {
          utils.set(el, { width: '' });
          utils.set(track, { opacity: 1 });
          utils.set(bar, { stroke: '#ff5a3c' });
          el.setAttribute('aria-label', 'Download invoice');
          state = 'idle';
        }, 1250),
    );
  };

  const click = (): void => {
    if (state === 'idle') start();
    else if (state === 'done') reset();
  };
  el.addEventListener('click', click, { signal });
  return { el, click };
}
