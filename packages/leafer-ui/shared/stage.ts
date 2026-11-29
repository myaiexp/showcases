// Leafer UI stage: panes on paper, engines freed on unmount, fake pointer
//
// Traps are listed in ./traps.md (add to it).
import { createLifecycle } from '@/stage/lifecycle.ts';
import type { MountContext } from '@/types.ts';
import type { ILeaferBase } from 'leafer-ui';
import { createGhost, type Ghost } from './ghost.ts';

/** The panes' background: the docs' default colours (black text, editor blue) are drawn for a white page. */
export const PAPER = '#f7f5f0';

/** A Leafer, an App, or anything else with the engine's destroy(sync). */
type Engine = { destroy(sync?: boolean): void; interaction?: ILeaferBase['interaction'] };

export interface StageOptions {
  /** Captions for several engines side by side; one pane with no caption when left out. */
  panes?: readonly string[];
  /** One line under the panes in the full view, such as "Drag a shape". */
  hint?: string;
  /** Full-view pane height (default 420). */
  height?: number;
  /** Full-view pane width cap (default 860). */
  width?: number;
  /** Pane background (default `PAPER`). Pass 'transparent' when the engine paints its own `fill`. */
  paper?: string;
}

export interface Pane {
  /** Hand this to `new Leafer({ view: pane.view })`. The engine adds its canvas inside. */
  view: HTMLDivElement;
  /** CSS pixels of the view. */
  width: number;
  height: number;
  caption: HTMLDivElement | null;
}

export interface Stage extends Pane {
  panes: Pane[];
  preview: boolean;
  /** Control bar under the panes, or null in a card. */
  bar: HTMLElement | null;
  /** The outer column: panes, hint, bar. Append extra full-view panels here. */
  box: HTMLDivElement;
  /** Call right after `new Leafer(...)` / `new App(...)`: destroys it (synchronously) on dispose. */
  own<E extends Engine>(engine: E, pane?: Pane): E;
  /** Destroys an owned engine now and empties its pane, for examples that rebuild one. */
  release(engine: Engine): void;
  /** A fake pointer for a card: drives this engine's interaction in code, with a visible dot. */
  ghost(engine: Engine, pane?: Pane): Ghost;
  /** Calls `frame(dt, t)` every animation frame (seconds) until dispose. */
  loop(frame: (dt: number, t: number) => void): void;
  /** Calls `fn` every `ms` until dispose. Returns a cancel. */
  every(ms: number, fn: () => void): () => void;
  /** Calls `fn` once after `ms`, unless disposed first. Returns a cancel. */
  after(ms: number, fn: () => void): () => void;
  /** Resolves after `ms`, or rejects with STOPPED once disposed: lets a card script await steps. */
  wait(ms: number): Promise<void>;
  /** Runs a script that awaits `wait()`; STOPPED and errors after dispose are silent. */
  play(script: () => unknown): void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export { STOPPED } from '@/stage/lifecycle.ts';

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);

  const row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:center;align-items:flex-start;gap:12px;width:100%';
  box.append(row);

  const captions = opts.panes ?? [null];
  const n = captions.length;
  const avail = el.clientWidth || (preview ? 280 : 760);
  const capH = captions[0] === null ? 0 : preview ? 16 : 22;
  const height = Math.floor((preview ? 200 : (opts.height ?? 420)) - capH);
  const width = Math.floor(Math.min(preview ? avail : (opts.width ?? 860), (avail - 12 * (n - 1)) / n));
  const paper = opts.paper ?? PAPER;

  const panes: Pane[] = captions.map((text) => {
    const cell = document.createElement('div');
    cell.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
    const view = document.createElement('div');
    view.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;
      border-radius:6px;background:${paper}`;
    cell.append(view);
    let caption: HTMLDivElement | null = null;
    if (text !== null) {
      caption = document.createElement('div');
      caption.style.cssText = `font:${preview ? 11 : 13}px/1.3 ui-monospace,monospace;color:var(--fg-2);
        text-align:center;max-width:${width}px;overflow-wrap:anywhere`;
      caption.textContent = text;
      cell.append(caption);
    }
    row.append(cell);
    return { view, width, height, caption };
  });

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

  const owned = new Map<Engine, () => void>();
  const paneOf = new Map<Engine, Pane>();
  const ghosts: Ghost[] = [];
  const life = createLifecycle({
    label: 'leafer-ui',
    parent: ctx.signal,
    onError(err, what) {
      const msg =
        what === 'cleanup' ? 'leafer-ui stage: a dispose callback threw' : what === 'script' ? 'leafer-ui card script' : `leafer-ui ${what} failed`;
      console.error(msg, err);
    },
  });
  // Ghosts go first, before the example's own cleanups: the abort event fires ahead of every onDispose.
  life.signal.addEventListener('abort', () => ghosts.forEach((g) => g.dispose()), { once: true });
  // Registered first, so it runs last: engines are freed after the example's cleanups, then the box goes.
  life.onDispose(() => {
    for (const free of owned.values()) free();
    owned.clear();
    box.remove();
  });

  const stage: Stage = {
    ...panes[0]!,
    panes,
    preview,
    bar,
    box,
    get disposed() {
      return life.disposed;
    },
    own(engine, pane = panes[0]!) {
      paneOf.set(engine, pane);
      // Every engine hears keys on the whole document (the editor moves its selection on arrow
      // keys), so a card would react to the reader's typing. Cards send keys through the ghost.
      if (preview && engine.interaction) engine.interaction.config.keyEvent = false;
      // A mount that awaited can get here after unmount: free it at once.
      if (life.disposed) queueMicrotask(() => freeEngine(engine, pane));
      else owned.set(engine, () => freeEngine(engine, pane));
      return engine;
    },
    release(engine) {
      const free = owned.get(engine);
      owned.delete(engine);
      free?.();
    },
    ghost(engine, pane) {
      const g = createGhost(engine, pane ?? paneOf.get(engine) ?? panes[0]!, () => !life.disposed && owned.has(engine));
      ghosts.push(g);
      return g;
    },
    loop(frame) {
      const start = performance.now();
      life.frame((now, dt) => frame(Math.min(0.1, dt), (now - start) / 1000));
    },
    every: life.every,
    after: life.after,
    wait: life.wait,
    play: life.play,
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}

/**
 * Runs a card script (an async function of awaited steps) in a loop until dispose. The
 * stage's `wait()` rejects with STOPPED once disposed, which ends the script quietly.
 */
export function script(stage: Stage, run: () => Promise<void>): void {
  stage.play(async () => {
    while (!stage.disposed) await run();
  });
}

/** Destroys one engine synchronously (the default destroy waits a tick) and empties its pane. */
function freeEngine(engine: Engine, pane: Pane): void {
  try {
    engine.destroy(true);
  } catch (err) {
    // The DOM is dropped below either way; say why destroy stopped part-way.
    console.error('leafer-ui destroy failed', err);
  }
  pane.view.replaceChildren();
}
