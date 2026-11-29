// Shared dotLottie stage: sized canvas, control bar, card timers, player teardown
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, ... }))`, then the
// library calls it is about, then `return stage.dispose`. Traps are in shared/traps.md.
import type { MountContext } from '@/types.ts';
import { createGhost, type Ghost, type GhostTarget } from './ghost.ts';
import './setup.ts';

/** The pane background behind transparent animations (CSS only, never drawn into the canvas). */
export const INK = '#12151b';

export interface StageOptions {
  /** Full-view canvas height in CSS px (default 420). */
  height?: number;
  /** Full-view canvas width cap in CSS px (default 560). */
  width?: number;
  /** One line under the canvas in the full view, such as "Click the toggle". */
  hint?: string;
  /** Pane background (default `INK`). */
  background?: string;
  /** Extra canvases beside the first one, for examples with several players (default 1 total). */
  canvases?: number;
}

/** The one player surface `own()` needs: both DotLottie and DotLottieWorker have these. */
export interface Owned {
  readonly isReady: boolean;
  destroy(): unknown;
  addEventListener(type: 'ready', listener: () => void): unknown;
}

export interface Stage {
  /** The <canvas> to hand to `new DotLottie({ canvas })`; in the DOM and CSS-sized. */
  canvas: HTMLCanvasElement;
  /** Every canvas when `canvases` > 1 (the first is `canvas`). */
  canvases: HTMLCanvasElement[];
  /** The box around the canvases: background, and the place for overlays. */
  frame: HTMLDivElement;
  width: number;
  height: number;
  preview: boolean;
  /** Control bar under the canvas, or null in a card. */
  bar: HTMLElement | null;
  /** The outer column: canvas, hint, bar. Append extra full-view panels here. */
  box: HTMLDivElement;
  /** Destroys the player on dispose, even when it is still waiting for the WASM. */
  own<T extends Owned>(player: T): T;
  /** A fake pointer for a card: posts state-machine pointer events and shows a dot. */
  ghost(target: GhostTarget, canvas?: HTMLCanvasElement): Ghost;
  every(ms: number, fn: () => void): void;
  after(ms: number, fn: () => void): void;
  /** Resolves after `ms` (never rejects; check `stage.disposed` after awaiting). */
  wait(ms: number): Promise<void>;
  /** Runs an async card script again and again until dispose, `gap` ms apart. */
  repeat(script: () => Promise<unknown>, gap?: number): void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);

  const avail = el.clientWidth || (preview ? 280 : 560);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 560));
  const height = preview ? 200 : (opts.height ?? 420);
  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;display:flex;
    gap:${preview ? 4 : 10}px;border-radius:${preview ? 0 : 8}px;background:${opts.background ?? INK};flex:none`;
  const count = Math.max(1, opts.canvases ?? 1);
  const canvases: HTMLCanvasElement[] = [];
  for (let i = 0; i < count; i++) {
    const canvas = document.createElement('canvas');
    // The player sizes the pixel buffer from this CSS box on load (times its devicePixelRatio).
    canvas.style.cssText = 'display:block;flex:1 1 0;min-width:0;height:100%;touch-action:none';
    frame.append(canvas);
    canvases.push(canvas);
  }
  box.append(frame);

  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:680px';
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
  const disposers: (() => void)[] = [];
  const players: Owned[] = [];
  let disposed = false;

  const stage: Stage = {
    canvas: canvases[0]!,
    canvases,
    frame,
    width,
    height,
    preview,
    bar,
    box,
    get disposed() {
      return disposed;
    },
    own(player) {
      players.push(player);
      if (disposed) queueMicrotask(() => free(player));
      return player;
    },
    ghost(target, canvas = canvases[0]!) {
      return createGhost(target, canvas, frame, () => !disposed, stage.onDispose);
    },
    every(ms, fn) {
      if (disposed) return;
      timers.add(window.setInterval(fn, ms));
    },
    after(ms, fn) {
      if (disposed) return;
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    },
    wait(ms) {
      return new Promise((resolve) => {
        if (disposed) resolve();
        else stage.after(ms, resolve);
      });
    },
    repeat(script, gap = 600) {
      const run = async (): Promise<void> => {
        while (!disposed) {
          try {
            await script();
          } catch (err) {
            if (!disposed) console.error('dotlottie card script failed', err);
            return;
          }
          await stage.wait(gap);
        }
      };
      void run();
    },
    onDispose(fn) {
      if (disposed) fn();
      else disposers.push(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const t of timers) {
        clearInterval(t);
        clearTimeout(t);
      }
      for (const fn of disposers.splice(0)) {
        try {
          fn();
        } catch (err) {
          console.error('dotlottie stage cleanup failed', err);
        }
      }
      for (const player of players.splice(0)) free(player);
      box.remove();
    },
  };
  ctx.signal.addEventListener('abort', () => stage.dispose(), { once: true });
  return stage;
}

/**
 * destroy() before the WASM is ready does not stick: the constructor's pending init creates
 * the core afterwards and loads the animation anyway. So a player that is not ready yet is
 * destroyed again on its `ready` event, which fires before it loads anything.
 */
function free(player: Owned): void {
  const ready = player.isReady;
  try {
    void player.destroy();
  } catch (err) {
    console.error('dotlottie destroy failed', err);
  }
  if (!ready) player.addEventListener('ready', () => void player.destroy());
}
