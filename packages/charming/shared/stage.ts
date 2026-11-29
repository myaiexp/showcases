// Shared Charming stage: dark pane, renderer cleanup, frame loop, pointer, timers
//
// Every example: `const stage = createStage(el, ctx)`, creates its renderer with
// `stage.own(cm.canvas({width: stage.width, height: stage.height, dpi: stage.dpi}))`, puts the node
// on screen with `stage.show(renderer.node())`, and returns `stage.dispose`. Traps: shared/traps.md.
import type { Renderer } from 'charmingjs';
import type { MountContext } from '@/types.ts';
import { nodeSize, toNode, trackPointer, type Pointer } from './pointer.ts';

/** The pane background behind every example. */
export const INK = '#0d0f14';

export interface StageOptions {
  /** Full-view height in CSS px (default 480). */
  height?: number;
  /** Full-view width cap in CSS px (default 720). */
  width?: number;
  /** One line under the pane in the full view, such as "Drag across the canvas". */
  hint?: string;
  /** Pane background (default `INK`). */
  background?: string;
}

export interface Stage {
  /** The pane size in CSS px: 280×200-ish in a card, up to 720×480 in the full view. */
  width: number;
  height: number;
  preview: boolean;
  /** Pixel ratio to pass renderers as `dpi`: 1 in cards (cheap), the screen's (≤ 2) in full views. */
  dpi: number;
  /** The pane: centres what `show()` puts in it, clips the rest. */
  frame: HTMLDivElement;
  /** The outer column: pane, caption, hint, control bar. Append extra full-view panels here. */
  box: HTMLDivElement;
  /** Control bar under the pane, or null in a card. */
  bar: HTMLElement | null;
  /** Appends a node to the pane; one larger than the pane is scaled down to fit (aspect kept). */
  show<N extends Element>(node: N): N;
  /** Frees the renderer on cleanup (WebGL context, terminal WASM backend) and returns it. */
  own<R extends Renderer>(renderer: R): R;
  /**
   * Calls `frame(t)` every animation frame (`t` in seconds since the loop started), or at most
   * `fps` times a second. An error stops the loop and shows in the caption.
   */
  loop(frame: (t: number) => void, fps?: number): void;
  /** A live pointer over `node`, in the node's own pixels: the mouse, or a scripted path in cards. */
  pointer(node: Element): Pointer;
  /** Calls `fn(x, y)` on each press on `node` (node pixels); in cards, at a random spot every `ms`. */
  press(node: Element, fn: (x: number, y: number) => void, ms?: number): void;
  /** A caption line under the pane (shown small in cards too). */
  say(text: string): void;
  every(ms: number, fn: () => void): void;
  after(ms: number, fn: () => void): void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);

  const avail = el.clientWidth || (preview ? 280 : 720);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 720));
  const height = preview ? 200 : (opts.height ?? 480);

  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;flex:none;
    display:flex;align-items:center;justify-content:center;border-radius:${preview ? 0 : 8}px;
    background:${opts.background ?? INK}`;
  box.append(frame);

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#c9d1d9;pointer-events:none;text-shadow:0 0 3px #000'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;max-width:720px;min-height:1.4em';
  if (preview) frame.append(caption);
  else box.append(caption);

  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:720px';
    hint.textContent = opts.hint;
    box.append(hint);
  }
  let bar: HTMLElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    box.append(bar);
  }

  const timers = new Set<number>();
  const loops = new Set<{ id: number }>();
  const disposers: (() => void)[] = [];
  const renderers: Renderer[] = [];
  const pointers: { tick(t: number): void }[] = [];
  const born = performance.now();
  let disposed = false;

  const free = (r: Renderer): void => {
    try {
      // Neither renderer frees itself: a WebGL context lives until the page drops it (browsers cap
      // them at ~16), and a terminal's grid sits in the shared WASM memory until freed.
      if ('_gl' in r) r._gl.getExtension('WEBGL_lose_context')?.loseContext();
      if ('_backend' in r) r._backend.free();
    } catch (err) {
      console.error('charming renderer cleanup failed', err);
    }
  };

  const guard = (fn: () => void) => (): void => {
    if (disposed) return;
    try {
      fn();
    } catch (err) {
      console.error('charming example timer failed', err);
    }
  };

  const stage: Stage = {
    width,
    height,
    preview,
    dpi: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    frame,
    box,
    bar,
    get disposed() {
      return disposed;
    },
    show(node) {
      frame.insertBefore(node, preview ? caption : null);
      const { w, h } = nodeSize(node as unknown as HTMLElement);
      const s = Math.min(1, width / (w || width), height / (h || height));
      if (s < 1) (node as unknown as HTMLElement).style.transform = `scale(${s})`;
      (node as unknown as HTMLElement).style.flex = 'none';
      return node;
    },
    own(renderer) {
      if (disposed) free(renderer);
      else renderers.push(renderer);
      return renderer;
    },
    loop(draw, fps) {
      if (disposed) return;
      const start = performance.now();
      const run = { id: 0 };
      let last = -Infinity;
      const tick = (now: number): void => {
        if (disposed) return;
        run.id = requestAnimationFrame(tick);
        if (fps && now - last < 1000 / fps - 1) return;
        last = now;
        for (const p of pointers) p.tick((now - born) / 1000);
        try {
          draw((now - start) / 1000);
        } catch (err) {
          cancelAnimationFrame(run.id);
          loops.delete(run);
          console.error('charming frame failed', err);
          stage.say(`Stopped: ${(err as Error).message}`);
        }
      };
      run.id = requestAnimationFrame(tick);
      loops.add(run);
    },
    pointer(node) {
      const p = trackPointer(node as HTMLElement, preview, stage.onDispose);
      pointers.push(p);
      return p;
    },
    press(node, fn, ms = 900) {
      if (preview) {
        stage.every(ms, () => {
          const { w, h } = nodeSize(node as HTMLElement);
          fn(w * (0.15 + 0.7 * Math.random()), h * (0.15 + 0.7 * Math.random()));
        });
        return;
      }
      const onDown = (e: Event): void => {
        const pe = e as PointerEvent;
        const [x, y] = toNode(node as HTMLElement, pe.clientX, pe.clientY);
        guard(() => fn(x, y))();
      };
      node.addEventListener('pointerdown', onDown);
      stage.onDispose(() => node.removeEventListener('pointerdown', onDown));
    },
    say(text) {
      caption.textContent = text;
    },
    every(ms, fn) {
      if (!disposed) timers.add(window.setInterval(guard(fn), ms));
    },
    after(ms, fn) {
      if (disposed) return;
      const id = window.setTimeout(() => {
        timers.delete(id);
        guard(fn)();
      }, ms);
      timers.add(id);
    },
    onDispose(fn) {
      if (disposed) fn();
      else disposers.push(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const run of loops) cancelAnimationFrame(run.id);
      loops.clear();
      for (const t of timers) {
        clearInterval(t);
        clearTimeout(t);
      }
      timers.clear();
      for (const fn of disposers.splice(0)) {
        try {
          fn();
        } catch (err) {
          console.error('charming stage cleanup failed', err);
        }
      }
      // Renderers last: a frame already queued must not draw into a freed backend.
      for (const r of renderers.splice(0)) free(r);
      box.remove();
    },
  };

  ctx.signal.addEventListener('abort', () => stage.dispose(), { once: true });
  return stage;
}
