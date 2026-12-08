// Shared textmode.js stage: sized pane, sketch cleanup, scripted mouse for cards, controls
//
// Every example: `const stage = createStage(el, ctx)`, then
// `const t = stage.own(textmode.create({ ...stage.size, fontSize: 16 }))`, its own setup/draw
// code, and `return stage.dispose`. Read shared/traps.md first, and add every trap you find to it.
import type { Textmodifier } from 'textmode.js';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view canvas height in CSS px (default 440). */
  height?: number;
  /** Full-view canvas width cap in CSS px (default 720). */
  width?: number;
  /** One line under the pane in the full view, such as "Move the mouse over the grid". */
  hint?: string;
}

/** What `textmode.create()` needs to fill the pane: spread it into the options. */
export interface StageSize {
  width: number;
  height: number;
  /** 1 in cards (cheap under software WebGL), the screen's ratio (≤ 2) in the full view. */
  pixelDensity: number;
  /** 30 in cards, 60 in the full view. */
  frameRate: number;
}

/** A point on the canvas as fractions of its width and height (0..1). */
export type GhostPath = (seconds: number) => [number, number];

export interface GhostOptions {
  /** Where the scripted mouse is at each moment (default: a slow figure of eight). */
  path?: GhostPath;
  /** Click (mousedown, mouseup, click) every `ms` at the current spot; 0 = never (default). */
  clickEvery?: number;
  /** Hold the button down while moving, so mouseDragged fires (default false). */
  drag?: boolean;
}

export interface Stage extends Lifecycle {
  /** The pane the canvas sits in. */
  root: HTMLDivElement;
  /** Control bar under the pane, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  size: StageSize;
  /** Moves the sketch's canvas into the pane and destroys the sketch on cleanup. Returns it. */
  own<T extends Textmodifier>(t: T): T;
  /**
   * Cards only (no-op in the full view, where the real mouse works): moves a scripted mouse over
   * the sketch's canvas, so mouse-driven examples stay alive with no pointer.
   */
  ghost(t: Textmodifier, opts?: GhostOptions): void;
  /** Sets the plain-English line under the pane (a small overlay line in cards). */
  say(text: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

const figureEight: GhostPath = (s) => [0.5 + 0.36 * Math.sin(s * 0.9), 0.5 + 0.3 * Math.sin(s * 1.8)];

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'textmode.js', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 720);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 720));
  const height = preview ? 200 : (opts.height ?? 440);
  const size: StageSize = {
    width,
    height,
    pixelDensity: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    frameRate: preview ? 30 : 60,
  };

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none;overflow:hidden;
    background:#000;border-radius:${preview ? 0 : 8}px`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#d8dee9;pointer-events:none;text-shadow:0 0 3px #000,0 0 3px #000'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;max-width:720px;min-height:1.4em';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:720px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    wrap.append(bar);
  }
  el.append(wrap);

  // Registered first, so it runs last: sketches are destroyed after every other cleanup, which
  // stops their loops and loses their WebGL contexts (browsers cap live contexts at ~16).
  const sketches: Textmodifier[] = [];
  life.onDispose(() => {
    for (const t of sketches.splice(0).reverse()) {
      try {
        t.destroy();
      } catch (err) {
        console.error('textmode.js: destroy failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  function ghost(t: Textmodifier, o: GhostOptions = {}): void {
    if (!preview) return;
    const path = o.path ?? figureEight;
    const canvas = t.canvas;
    const dot = document.createElement('div');
    dot.style.cssText =
      'position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;opacity:.7;pointer-events:none;box-shadow:0 0 6px #fff';
    root.append(dot);
    let x = 0;
    let y = 0;
    // Non-bubbling, sent to the canvas only: textmode listens there for mouse input, and other
    // cards' sketches (and the window) never see these.
    const send = (type: string, buttons = 0): void => {
      const r = canvas.getBoundingClientRect();
      canvas.dispatchEvent(
        new MouseEvent(type, { clientX: r.left + x, clientY: r.top + y, buttons, bubbles: false }),
      );
    };
    const start = performance.now();
    if (o.drag) life.after(50, () => send('mousedown', 1));
    life.frame((now) => {
      const [fx, fy] = path((now - start) / 1000);
      x = fx * canvas.clientWidth;
      y = fy * canvas.clientHeight;
      dot.style.left = `${canvas.offsetLeft + x}px`;
      dot.style.top = `${canvas.offsetTop + y}px`;
      send('mousemove', o.drag ? 1 : 0);
    });
    if (o.clickEvery) {
      life.every(o.clickEvery, () => {
        send('mousedown', 1);
        send('mouseup');
        send('click');
        dot.animate([{ transform: 'scale(2.6)' }, { transform: 'scale(1)' }], 260);
      });
    }
  }

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    bar,
    preview,
    size,
    own(t) {
      const canvas = t.canvas;
      canvas.style.display = 'block';
      root.insertBefore(canvas, preview ? caption : null);
      if (life.disposed) t.destroy();
      else sketches.push(t);
      return t;
    },
    ghost,
    say(text) {
      caption.textContent = text;
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
