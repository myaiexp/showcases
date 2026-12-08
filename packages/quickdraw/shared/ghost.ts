// Scripted hand: real pointer and key events on a board, shown as a dot
//
// The events go through the editor's own input handlers, so the active tool does the work
// exactly as it would for a mouse, pen or finger. Paths are given in page space and mapped to
// the screen when the press starts, so drags that move the camera behave like a real hand.
import type { Editor } from '@quickdrawjs/core';
import type { Stage } from './stage.ts';

export type Pt = readonly [number, number];
type PointerKind = 'mouse' | 'pen' | 'touch';

export interface DragOptions {
  /** Duration of the stroke in ms (default 700). */
  ms?: number;
  /** Pen pressure along the stroke, t from 0 to 1 (default 0.5, what a mouse reports). */
  pressure?: (t: number) => number;
  pointerType?: PointerKind;
  shift?: boolean;
}

export interface KeyOptions {
  meta?: boolean;
  shift?: boolean;
  /** What the keycap shows (default: the key, with ⌘ and ⇧ for the modifiers). */
  label?: string;
}

export interface Ghost {
  /** Press, follow the page-space path over `ms`, release. */
  drag(path: readonly Pt[], o?: DragOptions): Promise<void>;
  /** Press and release at one page point. */
  tap(x: number, y: number, o?: { pointerType?: PointerKind }): Promise<void>;
  /** Move the dot (and hover events) to a page point without pressing. */
  hover(x: number, y: number, ms?: number): Promise<void>;
  /** A keydown and keyup on the board, with a keycap shown for a moment. */
  key(key: string, o?: KeyOptions): Promise<void>;
  hide(): void;
}

const STEP_MS = 16;
let nextPointerId = 9000;

/** Resamples a polyline to `n + 1` points evenly spaced by arc length. */
function resample(path: readonly Pt[], n: number): Pt[] {
  if (path.length < 2) return Array.from({ length: n + 1 }, () => path[0] ?? [0, 0]);
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
    seg.push(d);
    total += d;
  }
  const out: Pt[] = [];
  let i = 0;
  let acc = 0;
  for (let k = 0; k <= n; k++) {
    const target = (total * k) / n;
    while (i < seg.length - 1 && acc + seg[i]! < target) acc += seg[i++]!;
    const t = seg[i]! > 0 ? Math.min(1, (target - acc) / seg[i]!) : 0;
    const a = path[i]!;
    const b = path[i + 1]!;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

export function createGhost(stage: Stage, editor: Editor): Ghost {
  const host = editor.container;
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;left:0;top:0;z-index:36;width:14px;height:14px;margin:-7px 0 0 -7px;
    border-radius:50%;border:2px solid #ffd166;box-shadow:0 0 6px rgba(0,0,0,0.6);pointer-events:none;
    opacity:0;transition:opacity 160ms,background 80ms`;
  const cap = document.createElement('div');
  cap.style.cssText = `position:absolute;left:8px;bottom:${stage.preview ? 22 : 10}px;z-index:36;pointer-events:none;
    padding:3px 9px;border-radius:6px;font:600 ${stage.preview ? 12 : 15}px/1.3 ui-monospace,monospace;
    color:#211d14;background:#ffd166;box-shadow:0 2px 0 #b8892c;opacity:0;transition:opacity 160ms`;
  host.append(dot, cap);
  stage.onDispose(() => {
    dot.remove();
    cap.remove();
  });

  // The hand moves in screen space: a path is mapped to screen points once, when the press
  // starts, so a drag that pans or zooms the camera (hand tool, pinch) doesn't chase itself.
  type Scr = readonly [number, number];
  const toScreen = (p: Pt): Scr => {
    const s = editor.pageToScreen(p[0], p[1]);
    return [s.x, s.y];
  };
  let pos: Scr = [0, 0];
  const show = (s: Scr, down: boolean) => {
    pos = s;
    dot.style.transform = `translate(${s[0]}px, ${s[1]}px)`;
    dot.style.background = down ? 'rgba(255,209,102,0.85)' : 'transparent';
    dot.style.opacity = '1';
  };

  const fire = (type: string, s: Scr, id: number, kind: PointerKind, pressure: number, shift = false, down = type !== 'pointerup') => {
    const r = host.getBoundingClientRect();
    const ev = new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id,
      pointerType: kind,
      isPrimary: true,
      clientX: r.left + s[0],
      clientY: r.top + s[1],
      button: type === 'pointermove' ? -1 : 0,
      buttons: down ? 1 : 0,
      pressure: down ? pressure : 0,
      shiftKey: shift,
    });
    if (type === 'pointerdown') {
      // The editor focuses its container on pointerdown, which would pull focus away from
      // whatever the reader is typing in elsewhere on the page. A scripted press never needs it.
      host.focus = () => {};
      editor.canvas.dispatchEvent(ev);
      delete (host as { focus?: unknown }).focus;
    } else {
      editor.canvas.dispatchEvent(ev);
    }
  };

  return {
    async drag(path, o = {}) {
      const ms = o.ms ?? 700;
      const kind = o.pointerType ?? 'mouse';
      const pressure = o.pressure ?? (() => 0.5);
      const id = nextPointerId++;
      const pts = resample(path, Math.max(2, Math.round(ms / STEP_MS))).map(toScreen);
      show(pts[0]!, true);
      fire('pointerdown', pts[0]!, id, kind, pressure(0), o.shift);
      for (let k = 1; k < pts.length; k++) {
        await stage.wait(STEP_MS);
        show(pts[k]!, true);
        fire('pointermove', pts[k]!, id, kind, pressure(k / (pts.length - 1)), o.shift);
      }
      fire('pointerup', pts[pts.length - 1]!, id, kind, 0, o.shift);
      show(pts[pts.length - 1]!, false);
    },
    async tap(x, y, o = {}) {
      const id = nextPointerId++;
      const kind = o.pointerType ?? 'mouse';
      const s = toScreen([x, y]);
      show(s, true);
      fire('pointerdown', s, id, kind, 0.5);
      await stage.wait(90);
      fire('pointerup', s, id, kind, 0);
      show(s, false);
    },
    async hover(x, y, ms = 400) {
      const pts = resample([pos, toScreen([x, y])], Math.max(1, Math.round(ms / STEP_MS)));
      for (const p of pts) {
        show(p, false);
        fire('pointermove', p, 1, 'mouse', 0, false, false);
        await stage.wait(STEP_MS);
      }
    },
    async key(key, o = {}) {
      cap.textContent = o.label ?? `${o.meta ? '⌘' : ''}${o.shift ? '⇧' : ''}${key.length === 1 ? key.toUpperCase() : key}`;
      cap.style.opacity = '1';
      const init = { key, bubbles: true, cancelable: true, metaKey: !!o.meta, ctrlKey: !!o.meta, shiftKey: !!o.shift };
      host.dispatchEvent(new KeyboardEvent('keydown', init));
      await stage.wait(140);
      host.dispatchEvent(new KeyboardEvent('keyup', init));
      await stage.wait(500);
      cap.style.opacity = '0';
    },
    hide() {
      dot.style.opacity = '0';
      cap.style.opacity = '0';
    },
  };
}
