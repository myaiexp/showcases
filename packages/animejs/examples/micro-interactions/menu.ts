// Hamburger and close icon morph into each other, and the menu sheet opens with a staggered cascade
import { createTimeline, stagger, svg, utils } from 'animejs';
import type { Ctx } from './channels.ts';

export interface Menu {
  el: HTMLButtonElement;
  click(): void;
}

export function mountMenu(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Menu {
  const el = root.querySelector<HTMLButtonElement>('.mi-burger')!;
  const sheet = root.querySelector<HTMLElement>('.mi-menu')!;
  const links = [...sheet.querySelectorAll<HTMLElement>('a')];
  const lines = ['b1', 'b2', 'b3'].map((k) => el.querySelector<SVGPathElement>(`.mi-${k}`)!);
  const to = (k: string, form: 'open' | 'shut'): SVGPathElement => el.querySelector<SVGPathElement>(`[data-t="${k}-${form}"]`)!;
  utils.set(sheet, { display: 'none' });

  const set = (open: boolean): void => {
    el.setAttribute('aria-expanded', String(open));
    el.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    const form = open ? 'open' : 'shut';
    const tl = createTimeline({ defaults: { ease: 'inOutCubic' } });
    // Each bar morphs its path into the X form (the middle bar collapses to a point and fades).
    lines.forEach((line, i) => tl.add(line, { d: svg.morphTo(to(`b${i + 1}`, form)), duration: 460 }, i * 40));
    tl.add(lines[1]!, { opacity: open ? 0 : 1, duration: 260 }, 0);
    tl.add(el.firstElementChild!, { rotate: open ? 90 : 0, duration: 560, ease: 'outBack' }, 0);
    if (open) {
      utils.set(sheet, { display: 'flex' });
      tl.add(sheet, { opacity: [0, 1], translateY: [-12, 0], duration: 320, ease: 'outQuad' }, 60);
      tl.add(links, { opacity: [0, 1], translateX: [-18, 0], delay: stagger(60), duration: 420, ease: 'outCubic' }, 120);
    } else {
      tl.add(links, { opacity: 0, translateX: -10, delay: stagger(30, { reversed: true }), duration: 200, ease: 'inQuad' }, 0);
      tl.add(sheet, { opacity: 0, translateY: -8, duration: 220, ease: 'inQuad' }, 120);
      tl.call(() => utils.set(sheet, { display: 'none' }), 360);
    }
    ctx.ch.play(el, tl);
  };

  const click = (): void => set(el.getAttribute('aria-expanded') !== 'true');
  el.addEventListener('click', click, { signal });
  // Choosing a link or pressing Escape closes the sheet again.
  sheet.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) {
      e.preventDefault();
      if (el.getAttribute('aria-expanded') === 'true') click();
    }
  }, { signal });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.getAttribute('aria-expanded') === 'true') {
      click();
      el.focus();
    }
  }, { signal });
  return { el, click };
}
