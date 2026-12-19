// Cable input: drag from a jack to another, tap a cable or plug to pull it, or patch with the keyboard
import { distanceToCable, type Pt } from './cables.ts';
import { moduleDef } from './modules.ts';
import { cablesAt, canConnect, jackOf, orient, type Cable, type Patch } from './patch.ts';
import type { Pull } from './view.ts';

export interface WiringOpts {
  rack: HTMLElement;
  scroller: HTMLElement;
  jacks: ReadonlyMap<string, HTMLButtonElement>;
  signal: AbortSignal;
  patch(): Patch;
  positions(): ReadonlyMap<string, Pt>;
  /** The clock the cables sway on. */
  time(): number;
  seed(c: Cable): number;
  connect(c: Cable): void;
  remove(c: Cable): void;
  /** Any first touch on the rack: unlocks audio, dismisses hints. */
  touch(): void;
}

export interface Wiring {
  /** The cable under the finger, or null. */
  pull(): Pull | null;
  /** Once a frame: scrolls the rack while a cable is held near its edge and refreshes the jack under the finger. */
  tick(): void;
  release(): void;
}

const TAP_SLOP = 8;
const CABLE_HIT = 11;
const JACK_HIT = 30;

interface Drag {
  id: number;
  jack: string;
  cx: number;
  cy: number;
  sx: number;
  sy: number;
  moved: boolean;
  hover: string | null;
  verdict: boolean | null;
}

export function attachWiring(o: WiringOpts): Wiring {
  const opts = { signal: o.signal };
  let drag: Drag | null = null;
  let tap: { id: number; cable: Cable; sx: number; sy: number } | null = null;
  let armed: string | null = null;

  const rackPt = (cx: number, cy: number): Pt => {
    const r = o.rack.getBoundingClientRect();
    return { x: cx - r.left, y: cy - r.top };
  };
  /** Orients a drag from `jack` onto `other` and asks the patch whether it may stand. */
  const judge = (jack: string, other: string): { cable: Cable; ok: boolean } | null => {
    const cable = orient(jack, other);
    return cable ? { cable, ok: canConnect(o.patch(), cable.from, cable.to).ok } : null;
  };
  const mark = (): void => {
    for (const [id, b] of o.jacks) {
      b.classList.toggle('pb-ok', !!drag && !!judge(drag.jack, id)?.ok);
      b.classList.toggle('pb-hot', !!drag && drag.hover === id);
    }
  };
  const aim = (): void => {
    if (!drag) return;
    const p = rackPt(drag.cx, drag.cy);
    const pos = o.positions();
    let best: string | null = null;
    let bestD = JACK_HIT;
    for (const [id, c] of pos) {
      if (id === drag.jack || !judge(drag.jack, id)) continue;
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bestD) {
        best = id;
        bestD = d;
      }
    }
    drag.hover = best;
    drag.verdict = best ? judge(drag.jack, best)!.ok : null;
    mark();
  };
  const end = (): void => {
    drag = null;
    tap = null;
    mark();
  };

  const pointerdown = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    o.touch();
    const target = e.target as Element;
    const jack = (target.closest('.pb-jack') as HTMLElement | null)?.dataset.jack;
    if (jack) {
      e.preventDefault();
      try {
        o.rack.setPointerCapture(e.pointerId);
      } catch {
        /* a pointer that already ended cannot be captured */
      }
      drag = { id: e.pointerId, jack, cx: e.clientX, cy: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, hover: null, verdict: null };
      aim();
      return;
    }
    if (target.closest('input,button,label,output')) return;
    const p = rackPt(e.clientX, e.clientY);
    const pos = o.positions();
    for (const c of o.patch()) {
      const a = pos.get(c.from);
      const b = pos.get(c.to);
      if (a && b && distanceToCable(a, b, o.time(), o.seed(c), p) <= CABLE_HIT) {
        tap = { id: e.pointerId, cable: c, sx: e.clientX, sy: e.clientY };
        return;
      }
    }
  };
  const pointermove = (e: PointerEvent): void => {
    if (drag && e.pointerId === drag.id) {
      drag.cx = e.clientX;
      drag.cy = e.clientY;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > TAP_SLOP) drag.moved = true;
      aim();
    }
    if (tap && e.pointerId === tap.id && Math.hypot(e.clientX - tap.sx, e.clientY - tap.sy) > TAP_SLOP) tap = null;
  };
  const pointerup = (e: PointerEvent): void => {
    if (drag && e.pointerId === drag.id) {
      const d = drag;
      end();
      if (!d.moved) {
        const last = cablesAt(o.patch(), d.jack).pop();
        if (last) o.remove(last);
      } else if (d.hover) {
        const v = judge(d.jack, d.hover);
        if (v?.ok) o.connect(v.cable);
      }
    } else if (tap && e.pointerId === tap.id) {
      const c = tap.cable;
      end();
      o.remove(c);
    }
  };
  const cancel = (e: PointerEvent): void => {
    if ((drag && e.pointerId === drag.id) || (tap && e.pointerId === tap.id)) end();
  };
  o.rack.addEventListener('pointerdown', pointerdown, opts);
  o.rack.addEventListener('pointermove', pointermove, opts);
  o.rack.addEventListener('pointerup', pointerup, opts);
  o.rack.addEventListener('pointercancel', cancel, opts);

  // Keyboard: Enter on one jack, then on another, patches them; Delete pulls the last cable at a jack.
  const disarm = (): void => {
    if (armed) o.jacks.get(armed)?.classList.remove('pb-armed');
    armed = null;
  };
  for (const [id, b] of o.jacks) {
    b.addEventListener('click', (e) => {
      if (e.detail !== 0) return; // a pointer click: the pointer handlers above did the work
      o.touch();
      if (!armed) {
        armed = id;
        b.classList.add('pb-armed');
        return;
      }
      const v = armed === id ? null : judge(armed, id);
      disarm();
      if (v?.ok) o.connect(v.cable);
    }, opts);
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      const last = cablesAt(o.patch(), id).pop();
      if (last) o.remove(last);
    }, opts);
  }

  return {
    pull() {
      if (!drag?.moved) return null;
      const from = o.positions().get(drag.jack);
      if (!from) return null;
      const color = moduleDef(jackOf(drag.jack)!.module).color;
      const hover = drag.hover ? o.positions().get(drag.hover) : null;
      return { from, to: hover ?? rackPt(drag.cx, drag.cy), color, verdict: drag.verdict };
    },
    tick() {
      if (!drag) return;
      const r = o.scroller.getBoundingClientRect();
      const edge = 56;
      if (drag.cy < r.top + edge) o.scroller.scrollTop -= 10;
      else if (drag.cy > r.bottom - edge) o.scroller.scrollTop += 10;
      aim();
    },
    release() {
      end();
      disarm();
    },
  };
}
