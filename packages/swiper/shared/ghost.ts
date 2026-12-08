// Scripted pointer for cards: PointerEvents that drag a slider, shown as a dot
//
// Cards take no pointer input, yet touch behaviour (resistance, free mode momentum, short and
// long swipes) is what many examples are about. A ghost dispatches the same pointerdown /
// pointermove / pointerup sequence a finger would, so Swiper's own touch code runs. Each ghost
// has its own pointerId: Swiper listens for moves on `document` and filters by id, so two
// cards dragging at once never move each other's sliders.
import type { Stage } from './stage.ts';

let nextPointerId = 900;

export interface Ghost {
  /** Presses at (x, y) in scene px, drags by (dx, dy) over `ms`, and releases. */
  drag(dx: number, dy: number, o?: { ms?: number; x?: number; y?: number; hold?: number }): Promise<void>;
  /** A quick tap on `el` (a slide, a bullet, a button): pointerdown, pointerup, click at its centre. */
  tap(el: HTMLElement): Promise<void>;
}

/** A ghost that drags `target` (usually the `.swiper` element) inside `stage.root`. */
export function createGhost(stage: Stage, target: HTMLElement): Ghost {
  const pointerId = nextPointerId++;
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;z-index:50;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;
    background:rgba(255,255,255,0.85);box-shadow:0 0 0 4px rgba(122,162,255,0.45);pointer-events:none;
    opacity:0;transition:opacity 160ms,transform 160ms;transform:scale(0.6)`;
  stage.root.append(dot);

  const at = (x: number, y: number): { clientX: number; clientY: number } => {
    const box = stage.root.getBoundingClientRect();
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    return { clientX: box.left + x, clientY: box.top + y };
  };
  const fire = (type: string, x: number, y: number, el: EventTarget, buttons: number): void => {
    el.dispatchEvent(
      new PointerEvent(type, {
        ...at(x, y),
        pointerId,
        pointerType: 'touch',
        isPrimary: true,
        button: 0,
        buttons,
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
  };
  // Swiper's default touchEventsTarget is 'wrapper': a press must land inside .swiper-wrapper,
  // so it goes to the slide under the point. elementsFromPoint skips cards (pointer-events: none).
  const pressTarget = (x: number, y: number): HTMLElement => {
    const { clientX, clientY } = at(x, y);
    const slides = [...target.querySelectorAll<HTMLElement>('.swiper-slide, swiper-slide')];
    const hit = slides.find((s) => {
      const r = s.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    });
    return hit ?? target.querySelector<HTMLElement>('.swiper-wrapper') ?? target;
  };
  const show = (on: boolean): void => {
    dot.style.opacity = on ? '1' : '0';
    dot.style.transform = on ? 'scale(1)' : 'scale(0.6)';
  };

  return {
    async drag(dx, dy, o = {}) {
      const x0 = o.x ?? stage.width / 2;
      const y0 = o.y ?? stage.height / 2;
      const ms = o.ms ?? 450;
      at(x0, y0);
      show(true);
      await stage.wait(140);
      const pressed = pressTarget(x0, y0);
      fire('pointerdown', x0, y0, pressed, 1);
      const steps = Math.max(2, Math.round(ms / 16));
      for (let i = 1; i <= steps; i++) {
        await stage.wait(16);
        const k = i / steps;
        const e = k * k * (3 - 2 * k);
        fire('pointermove', x0 + dx * e, y0 + dy * e, pressed, 1);
      }
      if (o.hold) await stage.wait(o.hold);
      fire('pointerup', x0 + dx, y0 + dy, pressed, 0);
      show(false);
    },
    async tap(el) {
      const box = stage.root.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2 - box.left;
      const y = r.top + r.height / 2 - box.top;
      at(x, y);
      show(true);
      await stage.wait(140);
      fire('pointerdown', x, y, el, 1);
      await stage.wait(60);
      fire('pointerup', x, y, el, 0);
      el.dispatchEvent(new MouseEvent('click', { ...at(x, y), bubbles: true, cancelable: true }));
      show(false);
    },
  };
}
