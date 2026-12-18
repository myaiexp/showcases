// A text slot whose value rolls: the old text slides out one way while the new text slides in
import { animate } from 'animejs';
import type { Ctx } from './channels.ts';

export interface Roller {
  /** `dir` 1 rolls upward (value went up), -1 downward. */
  set(text: string, dir: 1 | -1): void;
  readonly text: string;
}

export function createRoller(host: HTMLElement, ctx: Ctx, initial: string): Roller {
  host.classList.add('mi-roller');
  const faces = [document.createElement('span'), document.createElement('span')] as const;
  host.replaceChildren(...faces);
  let cur = 0;
  faces[0].textContent = initial;
  faces[1].style.opacity = '0';

  return {
    get text() {
      return faces[cur]!.textContent ?? '';
    },
    set(text, dir) {
      const old = faces[cur]!;
      cur = 1 - cur;
      const next = faces[cur]!;
      next.textContent = text;
      const e = `${dir * 1.15}em`;
      // Both faces share one channel each, so a quick second roll replaces the first cleanly.
      ctx.ch.play(next, animate(next, { translateY: [e, '0em'], opacity: [0, 1], duration: 520, ease: 'outExpo' }));
      ctx.ch.play(old, animate(old, { translateY: `${-dir * 1.15}em`, opacity: 0, duration: 380, ease: 'outCubic' }));
    },
  };
}
