// Shared party.js stage: a scene, a canvas over it, card timers, teardown
//
// Every example: `const stage = createStage(el, ctx)`, builds its elements in `stage.scene`, fires
// effects as `stage.own(confetti(target, { canvas: stage.canvas, ... }))`, and returns
// `stage.dispose`. Traps are in shared/traps.md.
import type { Effect } from 'party-js';
import type { MountContext } from '@/types.ts';
import { createGhost, type Ghost } from './ghost.ts';

/** The pane background (CSS only; party.js clears its canvas to transparent every frame). */
export const INK = '#12151b';

export interface StageOptions {
  /** Full-view height in CSS px (default 420). */
  height?: number;
  /** Full-view width cap in CSS px (default 720). */
  width?: number;
  /** One line under the scene in the full view, such as "Click the button". */
  hint?: string;
  /** Pane background (default `INK`). */
  background?: string;
  /** Put the canvas under the scene's elements instead of over them. */
  behind?: boolean;
}

export interface Stage {
  /** The canvas every effect is handed as `canvas`; it covers the scene. */
  canvas: HTMLCanvasElement;
  /** A positioned box (inset 0, flex, centred) for the example's own elements. */
  scene: HTMLDivElement;
  /** The box around scene and canvas. */
  frame: HTMLDivElement;
  width: number;
  height: number;
  preview: boolean;
  /** Control bar under the scene, or null in a card. */
  bar: HTMLElement | null;
  /** The outer column: frame, hint, bar. Append extra full-view panels here. */
  box: HTMLDivElement;
  /** Stops the effect when the example unmounts (and at once if it already has). */
  own<T extends Effect>(effect: T): T;
  /** Stops every effect owned so far. */
  stopAll(): void;
  /** A button centred in the scene (or appended to `parent`). */
  button(label: string, parent?: HTMLElement): HTMLButtonElement;
  /** A small caption at the top of the scene, centred on `x` (for side-by-side columns). */
  label(text: string, x: number): HTMLElement;
  /** Presses an element for a card: a short squeeze, then `el.click()`. */
  press(el: HTMLElement): void;
  /**
   * The card's autoplay: in a card, `fn` runs at once and every `ms`; in the full view it runs
   * once after a short delay, so the page is not empty before the first click.
   */
  demo(ms: number, fn: () => void): void;
  /** A stand-in pointer that sends click and pointermove events to the scene (for cards). */
  ghost: Ghost;
  /** A caption line under the scene (also shown in cards, small). */
  say(text: string, tone?: 'info' | 'warn'): void;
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

  const avail = el.clientWidth || (preview ? 280 : 720);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 720));
  const height = preview ? 200 : (opts.height ?? 420);

  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;flex:none;
    border-radius:${preview ? 0 : 8}px;background:${opts.background ?? INK}`;
  const scene = document.createElement('div');
  scene.style.cssText = `position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:12px;z-index:${opts.behind ? 2 : 1}`;
  const canvas = document.createElement('canvas');
  // party.js sizes the bitmap from this CSS box (times devicePixelRatio) and leaves placement to us.
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;
    z-index:${opts.behind ? 1 : 2}`;
  frame.append(scene, canvas);
  box.append(frame);

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;bottom:4px;z-index:3;font:11px/1.3 ui-monospace,monospace;color:var(--fg-2);pointer-events:none'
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
  const disposers: (() => void)[] = [];
  const live = new Set<Effect>();
  let disposed = false;

  const guard = (fn: () => void) => (): void => {
    if (disposed) return;
    try {
      fn();
    } catch (err) {
      console.error('party-js example timer failed', err);
    }
  };

  const stage: Stage = {
    canvas,
    scene,
    frame,
    width,
    height,
    preview,
    bar,
    box,
    get disposed() {
      return disposed;
    },
    own(effect) {
      if (disposed) {
        effect.stop();
        return effect;
      }
      live.add(effect);
      void effect.finished.then(() => live.delete(effect));
      return effect;
    },
    stopAll() {
      for (const effect of [...live]) effect.stop();
      live.clear();
    },
    button(label, parent = scene) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = label;
      parent.append(b);
      return b;
    },
    label(text, x) {
      const small = document.createElement('small');
      small.style.cssText = `position:absolute;top:8px;left:${x}px;transform:translateX(-50%);
        font:11px ui-monospace,monospace;color:var(--fg-2);white-space:nowrap`;
      small.textContent = text;
      scene.append(small);
      return small;
    },
    press(target) {
      target.animate([{ scale: '1' }, { scale: '0.92' }, { scale: '1' }], { duration: 220, easing: 'ease-out' });
      target.click();
    },
    demo(ms, fn) {
      if (preview) {
        stage.after(250, fn);
        stage.every(ms, fn);
      } else {
        stage.after(400, fn);
      }
    },
    ghost: undefined as unknown as Ghost,
    say(text, tone = 'info') {
      caption.textContent = text;
      caption.style.color = tone === 'warn' ? 'var(--orange, #f0a040)' : 'var(--fg-2)';
    },
    every(ms, fn) {
      if (disposed) return;
      timers.add(window.setInterval(guard(fn), ms));
    },
    after(ms, fn) {
      if (disposed) return;
      const id = window.setTimeout(() => {
        timers.delete(id);
        guard(fn)();
      }, ms);
      timers.add(id);
    },
    wait(ms) {
      return new Promise((resolve) => {
        if (disposed) resolve();
        else {
          const id = window.setTimeout(() => {
            timers.delete(id);
            resolve();
          }, ms);
          timers.add(id);
        }
      });
    },
    repeat(script, gap = 600) {
      const run = async (): Promise<void> => {
        while (!disposed) {
          try {
            await script();
          } catch (err) {
            if (!disposed) console.error('party-js card script failed', err);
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
      timers.clear();
      for (const fn of disposers.splice(0)) {
        try {
          fn();
        } catch (err) {
          console.error('party-js stage cleanup failed', err);
        }
      }
      // A provided canvas keeps its animation loop and ResizeObserver until its last effect ends.
      stage.stopAll();
      box.remove();
    },
  };
  stage.ghost = createGhost(scene, frame);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.say('Your system asks for reduced motion, so party.js skips these effects (reducedMotion: "skip").', 'warn');
  }
  ctx.signal.addEventListener('abort', () => stage.dispose(), { once: true });
  return stage;
}
