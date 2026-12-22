// Leafer UI stage: panes on paper, engines freed on unmount, fake pointer
//
// Traps are listed in ./traps.md (add to it).
import { createChrome } from '@/stage/chrome.ts';
import { createLifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { createPaneRow } from '@/stage/pane-row.ts';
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
  const { row, panes: cells } = createPaneRow(el, {
    preview,
    captions: opts.panes,
    height: opts.height ?? 420,
    paneWidth: opts.width ?? 860,
  });
  const paper = opts.paper ?? PAPER;
  const panes: Pane[] = cells.map(({ box, width, height, caption }) => {
    box.style.background = paper;
    return { view: box, width, height, caption };
  });
  const { box, bar } = createChrome(el, row, { preview, hint: opts.hint });

  const paneOf = new WeakMap<Engine, Pane>();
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
  // Created first, so it runs last: the example's own cleanups, then the engines, then the box.
  const owned = createOwnership<Engine>(
    life,
    (engine) => freeEngine(engine, paneOf.get(engine)!),
    () => box.remove(),
  );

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
      return owned.own(engine);
    },
    release(engine) {
      owned.release(engine);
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
