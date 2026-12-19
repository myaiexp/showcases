// The width rule with its grip, and the bar: alignment, tracking, next
import type { Align } from './targets.ts';

export const ALIGNS: Array<{ id: Align; label: string }> = [
  { id: 'left', label: 'Left' },
  { id: 'center', label: 'Centre' },
  { id: 'justify', label: 'Justify' },
  { id: 'balance', label: 'Balance' },
];

export interface Handle {
  el: HTMLElement;
  /** Places the rule at x, spanning y0..y1 (stage px). */
  place(x: number, y0: number, y1: number): void;
  destroy(): void;
}

/** A vertical rule with a grip; dragging it reports the pointer's stage x. */
export function createHandle(stage: HTMLElement, onDrag: (stageX: number) => void): Handle {
  const el = document.createElement('div');
  el.className = 'st-rule';
  // Also a keyboard slider: focus it and the arrow keys move the column edge.
  el.tabIndex = 0;
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-label', 'Column width');
  let at = 0;
  el.innerHTML = '<span class="st-grip"><i></i><i></i><i></i></span>';
  stage.append(el);
  const move = (e: PointerEvent): void => onDrag(e.clientX - stage.getBoundingClientRect().left);
  const down = (e: PointerEvent): void => {
    el.setPointerCapture(e.pointerId);
    el.classList.add('drag');
    e.preventDefault();
  };
  const hold = (e: PointerEvent): void => {
    if (el.hasPointerCapture(e.pointerId)) move(e);
  };
  const up = (e: PointerEvent): void => {
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.classList.remove('drag');
  };
  const key = (e: KeyboardEvent): void => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!d) return;
    e.preventDefault();
    onDrag(at + d * (e.shiftKey ? 64 : 16));
  };
  el.addEventListener('keydown', key);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', hold);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return {
    el,
    place(x, y0, y1) {
      at = x;
      el.style.transform = `translateX(${Math.round(x)}px)`;
      el.style.top = `${Math.round(y0)}px`;
      el.style.height = `${Math.round(y1 - y0)}px`;
    },
    destroy() {
      el.removeEventListener('keydown', key);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', hold);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.remove();
    },
  };
}

export interface Bar {
  el: HTMLElement;
  destroy(): void;
}

/** The slim control bar: alignment segments, a tracking slider, and Next. */
export function createBar(
  parent: HTMLElement,
  initial: { align: Align; tracking: number },
  on: { align(a: Align): void; tracking(px: number): void; next(): void },
): Bar {
  const el = document.createElement('div');
  el.className = 'st-bar';
  const seg = document.createElement('div');
  seg.className = 'st-seg';
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-label', 'Alignment');
  const buttons = ALIGNS.map(({ id, label }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('role', 'radio');
    b.dataset.align = id;
    return b;
  });
  const mark = (a: Align): void =>
    buttons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.align === a)));
  mark(initial.align);
  seg.append(...buttons);

  const track = document.createElement('label');
  track.className = 'st-track';
  track.innerHTML = '<span>Tracking</span>';
  const range = document.createElement('input');
  range.type = 'range';
  range.min = '-1';
  range.max = '8';
  range.step = '0.5';
  range.value = String(initial.tracking);
  range.setAttribute('aria-label', 'Tracking in pixels');
  track.append(range);

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'st-next';
  next.textContent = 'Next passage';
  el.append(seg, track, next);
  parent.append(el);

  const click = (e: Event): void => {
    const b = (e.target as HTMLElement).closest('button[data-align]') as HTMLElement | null;
    if (!b) return;
    const a = b.dataset.align as Align;
    mark(a);
    on.align(a);
  };
  const input = (): void => on.tracking(Number(range.value));
  const nextClick = (): void => on.next();
  seg.addEventListener('click', click);
  range.addEventListener('input', input);
  next.addEventListener('click', nextClick);
  return {
    el,
    destroy() {
      seg.removeEventListener('click', click);
      range.removeEventListener('input', input);
      next.removeEventListener('click', nextClick);
      el.remove();
    },
  };
}
