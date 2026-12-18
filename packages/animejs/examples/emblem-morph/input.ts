// Pointer input: hover tilts the emblem, a drag spins the rings, release settles them with a spring
import { createAnimatable } from 'animejs';
import type { AnimatableObject, AnimatableProperty } from 'animejs';

type Tilt = AnimatableObject & { rotateX: AnimatableProperty; rotateY: AnimatableProperty };
type Spin = AnimatableObject & { rotate: AnimatableProperty };

// How far each layer follows the spin: the rings swing against each other.
const FOLLOW = [1.4, -1, -1.8, 2, 0.7];
const MAX_TILT = 24;

export const attachPointer = (host: HTMLElement, tiltEl: Element, spinners: Element[]): (() => void) => {
  const tilt = createAnimatable(tiltEl as HTMLElement, {
    rotateX: { unit: 'deg' },
    rotateY: { unit: 'deg' },
    duration: 500,
    ease: 'outQuad',
  }) as Tilt;
  const spins = spinners.map((g) =>
    createAnimatable(g as SVGElement, { rotate: { unit: 'deg' }, duration: 450, ease: 'outQuart' }) as Spin);

  let hoverX = 0;
  let dragAngle = 0;
  let dragging = false;
  let lastX = 0;
  let pointerId = -1;

  const apply = (settle: boolean): void => {
    const base = hoverX * 14 + dragAngle;
    spins.forEach((s, i) => {
      if (settle) s.rotate(base * FOLLOW[i]!, 1700, 'outElastic(1, .45)');
      else s.rotate(base * FOLLOW[i]!);
    });
  };

  const aim = (e: PointerEvent): void => {
    const r = host.getBoundingClientRect();
    hoverX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    tilt.rotateY(hoverX * MAX_TILT);
    tilt.rotateX(-ny * MAX_TILT);
  };
  const rest = (): void => {
    hoverX = 0;
    tilt.rotateX(0, 1200);
    tilt.rotateY(0, 1200);
    apply(true);
  };

  const onMove = (e: PointerEvent): void => {
    aim(e);
    if (dragging) {
      dragAngle += (e.clientX - lastX) * 0.8;
      lastX = e.clientX;
    }
    apply(false);
  };
  const onDown = (e: PointerEvent): void => {
    dragging = true;
    pointerId = e.pointerId;
    lastX = e.clientX;
    host.setPointerCapture(e.pointerId);
    host.classList.add('is-grabbed');
    aim(e);
  };
  const onUp = (e: PointerEvent): void => {
    if (!dragging || e.pointerId !== pointerId) return;
    dragging = false;
    dragAngle = 0;
    host.classList.remove('is-grabbed');
    if (e.pointerType === 'mouse') {
      aim(e);
      apply(true);
    } else rest();
  };
  const onLeave = (e: PointerEvent): void => {
    if (!dragging && e.pointerType === 'mouse') rest();
  };

  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onUp);
  host.addEventListener('pointerleave', onLeave);
  return () => {
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerdown', onDown);
    host.removeEventListener('pointerup', onUp);
    host.removeEventListener('pointercancel', onUp);
    host.removeEventListener('pointerleave', onLeave);
    tilt.revert();
    for (const s of spins) s.revert();
  };
};
