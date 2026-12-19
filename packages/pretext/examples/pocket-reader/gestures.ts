// Page turning: a drag the page follows, taps on the outer thirds

export type Turning = {
  turn(dir: 1 | -1): void;
  busy(): boolean;
  destroy(): void;
};

type Options = {
  stage: HTMLElement;
  strip: HTMLElement;
  root: HTMLElement;
  width: () => number;
  has: (dir: 1 | -1) => boolean;
  /** Called when a turn finishes, before the strip's offset is cleared, so the new page is painted in place. */
  commit: (dir: 1 | -1) => void;
  /** A tap: -1 and 1 are the outer thirds, 0 the centre. */
  tap: (zone: -1 | 0 | 1) => void;
};

const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

export function attachTurning(o: Options): Turning {
  let anim: Animation | null = null;
  let drag: {
    id: number;
    x0: number;
    y0: number;
    t0: number;
    dx: number;
    v: number;
    lastX: number;
    lastT: number;
    active: boolean;
  } | null = null;

  const settle = (
    from: number,
    to: number,
    ms: number,
    done: () => void,
  ): void => {
    anim?.cancel();
    const a = o.strip.animate(
      [
        { transform: `translateX(${from}px)` },
        { transform: `translateX(${to}px)` },
      ],
      {
        duration: ms,
        easing: EASE,
        fill: "forwards",
      },
    );
    anim = a;
    a.onfinish = () => {
      done();
      o.strip.style.transform = "";
      a.cancel();
      if (anim === a) anim = null;
    };
  };

  const finish = (dir: 1 | -1, from: number): void => {
    const W = o.width();
    const left = Math.abs(-dir * W - from) / W;
    settle(from, -dir * W, Math.round(120 + 200 * left), () => o.commit(dir));
  };

  const down = (e: PointerEvent): void => {
    if (anim || (e.pointerType === "mouse" && e.button !== 0)) return;
    o.root.focus({ preventScroll: true });
    drag = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      t0: e.timeStamp,
      dx: 0,
      v: 0,
      lastX: e.clientX,
      lastT: e.timeStamp,
      active: false,
    };
  };

  const move = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.active) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y0)) {
        drag.active = true;
        o.stage.setPointerCapture(e.pointerId);
      } else return;
    }
    const dt = Math.max(1, e.timeStamp - drag.lastT);
    drag.v = 0.7 * drag.v + 0.3 * ((e.clientX - drag.lastX) / dt);
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    drag.dx = dx;
    // Past the first or last page the sheet resists, so it is clear there is nothing beyond.
    o.strip.style.transform = `translateX(${o.has(dx < 0 ? 1 : -1) ? dx : dx * 0.25}px)`;
  };

  const up = (e: PointerEvent): void => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    drag = null;
    const W = o.width();
    if (!d.active) {
      if (e.timeStamp - d.t0 < 600) {
        const x = (e.clientX - o.stage.getBoundingClientRect().left) / W;
        o.tap(x < 1 / 3 ? -1 : x > 2 / 3 ? 1 : 0);
      }
      return;
    }
    const dir = d.dx < 0 ? 1 : -1;
    const far = Math.abs(d.dx) > Math.min(W * 0.22, 90);
    const flick = Math.abs(d.v) > 0.5 && Math.sign(d.v) === Math.sign(d.dx);
    if (o.has(dir) && (far || flick)) finish(dir, d.dx);
    else settle(o.has(dir) ? d.dx : d.dx * 0.25, 0, 220, () => {});
  };

  const cancel = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag;
    drag = null;
    if (was.active) settle(was.dx, 0, 180, () => {});
  };

  o.stage.addEventListener("pointerdown", down);
  o.stage.addEventListener("pointermove", move);
  o.stage.addEventListener("pointerup", up);
  o.stage.addEventListener("pointercancel", cancel);

  return {
    turn(dir) {
      if (anim) return;
      if (o.has(dir)) finish(dir, 0);
      else {
        // A nudge at the book's ends: the sheet leans and returns.
        const a = o.strip.animate(
          [
            { transform: "translateX(0)" },
            { transform: `translateX(${-dir * 18}px)` },
            { transform: "translateX(0)" },
          ],
          { duration: 240, easing: EASE },
        );
        anim = a;
        a.onfinish = a.oncancel = () => {
          if (anim === a) anim = null;
        };
      }
    },
    busy: () => anim !== null,
    destroy() {
      o.stage.removeEventListener("pointerdown", down);
      o.stage.removeEventListener("pointermove", move);
      o.stage.removeEventListener("pointerup", up);
      o.stage.removeEventListener("pointercancel", cancel);
      anim?.cancel();
      anim = null;
    },
  };
}
