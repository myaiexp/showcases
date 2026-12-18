// Toggle switches: a spring thumb that squashes under the press and stretches toward where it is going
import { animate, spring, utils } from 'animejs';
import type { Ctx } from './channels.ts';

const OFF = '#d8d0c2';
const ON = '#4b3df2';
const TRAVEL = 22;

export interface Switch {
  el: HTMLButtonElement;
  toggle(): void;
}

function wire(el: HTMLButtonElement, ctx: Ctx, signal: AbortSignal): Switch {
  const thumb = el.querySelector<HTMLElement>('.mi-thumb')!;
  const isOn = (): boolean => el.getAttribute('aria-checked') === 'true';
  let pressed = false;

  const rest = (on: boolean): void => {
    utils.set(thumb, { x: on ? TRAVEL : 0, scaleX: 1, scaleY: 1, transformOrigin: on ? '100% 50%' : '0% 50%' });
    utils.set(el, { backgroundColor: on ? ON : OFF });
  };
  rest(isOn());

  const press = (): void => {
    pressed = true;
    // Squash toward the side the thumb is leaving from, so it seems to dig in.
    ctx.ch.play(thumb, animate(thumb, { scaleX: 1.3, scaleY: 0.86, duration: 160, ease: 'outQuad' }));
  };
  const letGo = (): void => {
    if (!pressed) return;
    pressed = false;
    ctx.ch.play(thumb, animate(thumb, { scaleX: 1, scaleY: 1, duration: 300, ease: 'outBack' }));
  };

  const toggle = (): void => {
    const on = !isOn();
    el.setAttribute('aria-checked', String(on));
    pressed = false; // a keyboard toggle skips the press, so the keyframes start squashed either way
    thumb.style.transformOrigin = on ? '100% 50%' : '0% 50%';
    ctx.ch.play(
      thumb,
      animate(thumb, {
        x: on ? TRAVEL : 0,
        scaleX: [
          { from: 1.3, to: 1.38, duration: 120, ease: 'outQuad' },
          { to: 1, duration: 520, ease: 'outElastic(1, .5)' },
        ],
        scaleY: [
          { from: 0.86, to: 0.8, duration: 120, ease: 'outQuad' },
          { to: 1, duration: 520, ease: 'outElastic(1, .5)' },
        ],
        ease: spring({ bounce: 0.55, duration: 650 }),
      }),
    );
    ctx.ch.play(el, animate(el, { backgroundColor: on ? ON : OFF, duration: 280, ease: 'outQuad' }));
    ctx.toast(`${el.dataset.label}`, on ? 'Turned on' : 'Turned off');
  };

  el.addEventListener('pointerdown', press, { signal });
  el.addEventListener('pointerleave', letGo, { signal });
  el.addEventListener('pointercancel', letGo, { signal });
  el.addEventListener('click', toggle, { signal });
  return { el, toggle };
}

export function mountSwitches(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Switch[] {
  return [...root.querySelectorAll<HTMLButtonElement>('.mi-switch')].map((el) => wire(el, ctx, signal));
}
