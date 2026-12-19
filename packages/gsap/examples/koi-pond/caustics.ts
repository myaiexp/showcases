// Caustic light: soft blobs and rings of pale light drifting across the pond floor on slow random tweens
import { gsap } from 'gsap';
import type { Pond } from './geometry.ts';

const { random } = gsap.utils;

interface Blob {
  el: HTMLElement;
  size: number;
}

export interface Caustics {
  layout(p: Pond): void;
}

export function createCaustics(parent: HTMLElement, ctx: gsap.Context, getPond: () => Pond): Caustics {
  const box = document.createElement('div');
  box.className = 'caustics';
  parent.append(box);
  const blobs: Blob[] = Array.from({ length: 10 }, (_, i) => {
    const el = document.createElement('div');
    el.className = i % 3 === 2 ? 'blob ring' : 'blob soft';
    box.append(el);
    return { el, size: random(0.7, 1.5) };
  });

  // A few long tweens on random values: where each blob goes next is redrawn every cycle
  ctx.add(() => {
    for (const b of blobs) {
      gsap.set(b.el, { x: random(0, getPond().w), y: random(0, getPond().h), opacity: random(0.2, 0.6) });
      gsap.to(b.el, {
        x: () => random(0, getPond().w),
        y: () => random(0, getPond().h),
        scale: () => random(0.7, 1.5),
        opacity: () => random(0.25, 0.9),
        duration: random(14, 26),
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        repeatRefresh: true,
      });
    }
  });

  return {
    layout(p) {
      box.style.clipPath = `path('${p.d}')`;
      for (const b of blobs) {
        const s = Math.round(p.u * b.size * 0.85);
        b.el.style.width = `${s}px`;
        b.el.style.height = `${s}px`;
        b.el.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`;
      }
    },
  };
}
