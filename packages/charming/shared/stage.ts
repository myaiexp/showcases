// Shared Charming stage: dark pane, renderer cleanup, frame loop, pointer, timers
//
// Every example: `const stage = createStage(el, ctx)`, creates its renderer with
// `stage.own(cm.canvas({width: stage.width, height: stage.height, dpi: stage.dpi}))`, puts the node
// on screen with `stage.show(renderer.node())`, and returns `stage.dispose`. Traps: shared/traps.md.
import type { Renderer } from 'charmingjs';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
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
  /** Aborts on dispose. */
  readonly signal: AbortSignal;
  /** Calls `fn` every `ms` until dispose. Returns a cancel. */
  every(ms: number, fn: () => void): () => void;
  /** Calls `fn` once after `ms`, unless disposed first. Returns a cancel. */
  after(ms: number, fn: () => void): () => void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const scene = createScene(el, { preview, width: opts.width ?? 720, height: opts.height ?? 480 });
  const { root: frame, width, height } = scene;
  frame.style.display = 'flex';
  frame.style.alignItems = 'center';
  frame.style.justifyContent = 'center';
  frame.style.background = opts.background ?? INK;
  const chrome = createChrome(el, frame, { preview, caption: 'readout', hint: opts.hint, maxWidth: 720 });
  const { box, bar, say } = chrome;
  const caption = chrome.caption!;

  const pointers: { tick(t: number): void }[] = [];
  const born = performance.now();

  const free = (r: Renderer): void => {
    // Neither renderer frees itself: a WebGL context lives until the page drops it (browsers cap
    // them at ~16), and a terminal's grid sits in the shared WASM memory until freed.
    if ('_gl' in r) r._gl.getExtension('WEBGL_lose_context')?.loseContext();
    if ('_backend' in r) r._backend.free();
  };

  const life = createLifecycle({
    label: 'charming',
    parent: ctx.signal,
    onError(err, what) {
      if (what === 'frame') {
        console.error('charming frame failed', err);
        stage.say(`Stopped: ${(err as Error).message}`);
      } else console.error(what === 'cleanup' ? 'charming stage cleanup failed' : 'charming example timer failed', err);
    },
  });
  // Registered first, so it runs last: a frame already queued must not draw into a freed backend.
  const renderers = createOwnership<Renderer>(life, free, () => box.remove());

  const stage: Stage = {
    width,
    height,
    preview,
    dpi: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    frame,
    box,
    bar,
    signal: life.signal,
    get disposed() {
      return life.disposed;
    },
    show(node) {
      frame.insertBefore(node, preview ? caption : null);
      const { w, h } = nodeSize(node as unknown as HTMLElement);
      const s = Math.min(1, width / (w || width), height / (h || height));
      if (s < 1) (node as unknown as HTMLElement).style.transform = `scale(${s})`;
      (node as unknown as HTMLElement).style.flex = 'none';
      return node;
    },
    own: renderers.own,
    loop(draw, fps) {
      // The fps throttle is ours; a throw ends the loop and onError puts it in the caption.
      const start = performance.now();
      let last = -Infinity;
      life.frame((now) => {
        if (fps && now - last < 1000 / fps - 1) return;
        last = now;
        for (const p of pointers) p.tick((now - born) / 1000);
        draw((now - start) / 1000);
      });
    },
    pointer(node) {
      const p = trackPointer(node as HTMLElement, preview, life.onDispose);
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
        try {
          fn(x, y);
        } catch (err) {
          console.error('charming example timer failed', err);
        }
      };
      node.addEventListener('pointerdown', onDown, { signal: life.signal });
    },
    say,
    every: life.every,
    after: life.after,
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}
