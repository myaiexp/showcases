// Parallax: each layer follows the pointer by its own depth; with no pointer the layers drift by themselves
import { animate, createAnimatable } from 'animejs';
import type { AnimatableObject, AnimatableProperty } from 'animejs';
import type { Layer } from './scene.ts';

type Shift = AnimatableObject & { translateX: AnimatableProperty; translateY: AnimatableProperty };

/** Call inside a scope: the animatables and the drift loop are reverted with it. */
export const createParallax = (layers: Layer[]): { aim(nx: number, ny: number): void; pointer(on: boolean): void } => {
  const shifts = layers.map((l) =>
    createAnimatable(l.el, {
      translateX: { unit: 'px' },
      translateY: { unit: 'px' },
      duration: 900,
      ease: 'outQuart',
    }) as Shift);

  const aim = (nx: number, ny: number): void => {
    shifts.forEach((s, i) => {
      const reach = layers[i]!.reach;
      s.translateX(-nx * reach);
      s.translateY(-ny * reach * 0.16);
    });
  };

  // The drift runs under the pointer too, but only steers while nobody is pointing.
  let held = false;
  const drift = { v: 0 };
  animate(drift, {
    v: [-0.6, 0.6],
    duration: 11000,
    alternate: true,
    loop: true,
    ease: 'inOutSine',
    onUpdate: () => {
      if (!held) aim(drift.v, Math.sin(drift.v * 2.4) * 0.5);
    },
  });
  return { aim, pointer: (on) => { held = on; } };
};

/** Pointer or drag over the stage steers the parallax; leaving (or lifting a finger) hands it back to the drift. */
export const attachPointer = (
  host: HTMLElement,
  par: { aim(nx: number, ny: number): void; pointer(on: boolean): void },
): (() => void) => {
  const aim = (e: PointerEvent): void => {
    const r = host.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    par.pointer(true);
    par.aim(nx, ny);
  };
  const down = (e: PointerEvent): void => {
    host.setPointerCapture(e.pointerId);
    host.classList.add('is-grabbed');
    aim(e);
  };
  const up = (e: PointerEvent): void => {
    host.classList.remove('is-grabbed');
    if (e.pointerType !== 'mouse') par.pointer(false);
  };
  const leave = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' && !host.classList.contains('is-grabbed')) par.pointer(false);
  };
  host.addEventListener('pointermove', aim);
  host.addEventListener('pointerdown', down);
  host.addEventListener('pointerup', up);
  host.addEventListener('pointercancel', up);
  host.addEventListener('pointerleave', leave);
  return () => {
    host.removeEventListener('pointermove', aim);
    host.removeEventListener('pointerdown', down);
    host.removeEventListener('pointerup', up);
    host.removeEventListener('pointercancel', up);
    host.removeEventListener('pointerleave', leave);
  };
};
