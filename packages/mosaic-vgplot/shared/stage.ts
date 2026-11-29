// Shared vgplot stage: per-mount Mosaic session, sizing, card fit, loops, cleanup
//
// Every example: `const stage = await createStage(el, ctx)`, `const { vg } = stage`, its own
// `await vg.coordinator().exec(vg.loadParquet(...))` calls, then `stage.show(vg.plot(...))` (or a
// vconcat of plots and inputs), then `return stage.dispose`. Traps are in shared/traps.md.
import { createLifecycle, isStopped } from '@/stage/lifecycle.ts';
import type { MountContext } from '@/types.ts';
import { createGhost, type Ghost } from './ghost.ts';
import { createSession, type VG } from './db.ts';
import './stage.css';

export interface StageOptions {
  /** Full-view plot height in px (default 380); cards are always 200. */
  height?: number;
  /** Full-view width cap in px (default 880). */
  maxWidth?: number;
  /** One line under the view in the full view, such as "Drag to brush". */
  hint?: string;
}

export interface Stage {
  /** The vgplot API on this mount's own coordinator. Call it as `vg.plot(...)`, never destructured. */
  vg: VG;
  /** A width for `vg.width()`: the card's, or the full view's. */
  width: number;
  /** A height for `vg.height()`: 200 in a card, `opts.height` in the full view. */
  height: number;
  preview: boolean;
  /** Places what vgplot returned (a plot, a layout, an input) and returns it. */
  show<T extends Element>(view: T): T;
  /** A text line under the view (full view and card), for values read from params and selections. */
  readout(): HTMLElement;
  /** A fake pointer for cards: brushes, hovers, taps and wheels plots made by vgplot. */
  ghost: Ghost;
  /** Resolves after `ms`; never settles once the stage is disposed. */
  wait(ms: number): Promise<void>;
  /** Runs an async card script again and again until dispose, `gap` ms apart. */
  repeat(script: () => Promise<unknown>, gap?: number): void;
  /** Calls `fn` every `ms` until dispose. */
  every(ms: number, fn: () => void): () => void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export async function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Promise<Stage> {
  const { preview } = ctx;
  const root = document.createElement('div');
  root.className = preview ? 'mv-stage mv-card' : 'mv-stage';
  const view = document.createElement('div');
  view.className = 'mv-view';
  root.append(view);
  el.append(root);

  const width = preview
    ? Math.max(220, Math.floor(el.clientWidth || 280))
    : Math.max(320, Math.min(opts.maxWidth ?? 880, Math.floor(root.clientWidth || el.clientWidth || 720)));
  const height = preview ? 200 : (opts.height ?? 380);

  if (!preview && opts.hint) {
    const hint = document.createElement('p');
    hint.className = 'mv-hint';
    hint.textContent = opts.hint;
    root.append(hint);
  }

  // Wired before the await: an unmount while the session loads disposes the lifecycle at once.
  const life = createLifecycle({
    label: 'mosaic-vgplot',
    parent: ctx.signal,
    onError: (err, what) => console.error(`mosaic-vgplot ${what === 'script' ? 'card script' : what}`, err),
  });
  // Registered first, so it runs last: the example's cleanups, the ghost and session, then the scene.
  life.onDispose(() => root.remove());
  const session = await createSession();

  // A card shows a whole dashboard: it scales the view down until it fits the 200px box.
  let fitObserver: ResizeObserver | null = null;
  const fit = (): void => {
    const w = view.scrollWidth;
    const h = view.scrollHeight;
    if (!w || !h) return;
    const s = Math.min(1, (root.clientWidth || width) / w, 200 / h);
    view.style.transform = s < 1 ? `scale(${s})` : '';
  };
  if (preview) {
    fitObserver = new ResizeObserver(fit);
    fitObserver.observe(view);
  }

  const ghost = createGhost(root, () => life.disposed);
  // Registered after the await (so it runs at once if the mount was already cancelled), but before
  // anything the example registers, so it still runs after the example's cleanups.
  life.onDispose(() => {
    fitObserver?.disconnect();
    ghost.dispose();
    void session.dispose();
  });

  // Never settles once stopped, not the core's rejection: 14 examples `await stage.wait()` at the top
  // of mount() (input-dashboard, input-search-contains, ...), where a rejection would be unhandled.
  const wait = (ms: number): Promise<void> =>
    life.wait(ms).catch((err: unknown) => (isStopped(err) ? new Promise<void>(() => {}) : Promise.reject(err)));

  return {
    vg: session.vg,
    width,
    height,
    preview,
    show(node) {
      view.append(node);
      if (preview) fit();
      return node;
    },
    readout() {
      const p = document.createElement('p');
      p.className = 'mv-readout';
      root.append(p);
      return p;
    },
    ghost,
    wait,
    repeat(script, gap = 600) {
      life.play(async () => {
        while (!life.disposed) {
          await script();
          await life.wait(gap);
        }
      });
    },
    every: life.every,
    onDispose: life.onDispose,
    get disposed() {
      return life.disposed;
    },
    dispose: life.dispose,
  };
}
