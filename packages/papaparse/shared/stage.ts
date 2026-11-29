// Shared Papa Parse stage: scene, caption, control bar, card loop, cleanup
//
// Traps found while building the gallery (add to this list):
// - Papa.parse(string) is synchronous and returns the results; Papa.parse(File | url) and
//   any parse with `worker: true` return nothing and deliver through `complete`. Every
//   async callback can land after the card unmounted: check `stage.disposed` first, or
//   route the work through `stage.play` / `stage.after`, which stop on dispose.
// - `step` and `chunk` stream: `complete` then gets no rows. Streaming parses keep going
//   after unmount unless the example calls `parser.abort()` (keep the parser from the
//   callback's second argument and abort it in `stage.onDispose`).
// - Papa.LocalChunkSize, RemoteChunkSize and DefaultDelimiter are page-wide. Set one,
//   call Papa.parse in the same synchronous block, and put the old value back. The
//   streamer reads chunkSize when it is built, so later chunks keep the value you set.
// - `download: true` uses XMLHttpRequest. Cards must not touch the network, so remote
//   examples serve their CSV from `shared/fake-server.ts` (https://data.example/...),
//   which answers in memory and logs each request. A worker parse downloads inside the
//   worker, where the fake server does not reach: never combine `worker` and `download`.
// - `worker: true` builds its worker from a Blob of the library's own source, so it
//   works from the Vite bundle with no worker file. Pause and resume do not exist there.
// - A textarea normalises \r\n to \n, so examples about line endings use read-only views.
// - The page font is monospace at ~8px per character in a 280px card: keep card CSV short.
// - Papa.unparse ends lines with \r\n by default; parse inputs here use \n, so a round trip
//   changes the line endings. unparse throws on unreadable input (an empty `columns`):
//   wrap full-view re-runs in `attempt()` from unparse-kit.ts.
// - A banned delimiter (Papa.BAD_DELIMITERS) is replaced by ',' in parse and unparse with no
//   error. Papa.parse ignores a `newline` other than \r, \n, \r\n. A leading BOM is stripped.
// - Single-column text adds an UndetectableDelimiter error, and a trailing newline adds an
//   empty row unless skipEmptyLines is set: neither means the option being shown failed.
// - An error's `row` counts records for quote errors (header = 0) and data rows for field
//   count errors; result-kit.ts `problemRecords` maps both to text lines and table rows.
// - A quoted line break spans two text lines: map lines to rows with unparse-kit `lineRows`.
// - Whitespace is invisible in table cells: show trimmed values with JSON.stringify.
// - With header: true, duplicate headers log a console line on every parse.
// - In a worker, rows come back per chunk: `step` over a string arrives in one burst. Stream a
//   File with `chunkSize` for visible progress. abort() ends the worker and calls complete.
// - chunkSize, LocalChunkSize and RemoteChunkSize do nothing without step or chunk (no Range).
//   Range and chunkSize cut by bytes, so a multi-byte letter on a boundary breaks: keep ASCII.
// - meta.cursor restarts after pause()/resume(): count rows yourself.
// - A fake-server URL that is not served falls through to the real network: serve a 404.
// - element.animate runs on the compositor and keeps moving while the main thread is frozen:
//   drive a "the page froze" picture from requestAnimationFrame.
import { createLifecycle } from '@/stage/lifecycle.ts';
import type { MountContext } from '@/types.ts';
import './papa.css';

export interface StageOptions {
  /** One line under the scene in the full view, such as "Edit the CSV". */
  hint?: string;
}

export type Tone = 'ok' | 'warn' | 'bad' | 'info';

export interface Stage {
  /** The scene: append the example's panes here. */
  root: HTMLElement;
  preview: boolean;
  /** Control bar above the scene, or null in a card. */
  bar: HTMLElement | null;
  /** Fires when the stage is disposed. */
  signal: AbortSignal;
  readonly disposed: boolean;
  /** Sets the plain-English line under the scene. */
  say(text: string, tone?: Tone): void;
  /** Calls `fn` every `ms` until dispose. Returns a cancel. */
  every(ms: number, fn: () => void): () => void;
  /** Calls `fn` once after `ms`, unless disposed first. Returns a cancel. */
  after(ms: number, fn: () => void): () => void;
  /** Resolves after `ms`; rejects (ending a `play` script) when the stage is disposed. */
  wait(ms: number): Promise<void>;
  /** Runs `script` over and over until dispose. */
  play(script: (wait: (ms: number) => Promise<void>) => Promise<void>): void;
  /**
   * Shows `items` one by one: in a card every `ms` for ever, in the full view once (the
   * first item) unless `loop` is set. Returns a function that shows item `i`.
   */
  cycle<T>(items: readonly T[], ms: number, show: (item: T, i: number) => void, loop?: boolean): (i: number) => void;
  onDispose(fn: () => void): void;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const wrap = document.createElement('div');
  wrap.className = preview ? 'pp-wrap pp-card' : 'pp-wrap pp-full';
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'pp-bar';
    wrap.append(bar);
  }
  const root = document.createElement('div');
  root.className = 'pp-scene';
  const caption = document.createElement('div');
  caption.className = 'pp-caption';
  wrap.append(root, caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'pp-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);

  const life = createLifecycle({
    label: 'papaparse stage',
    parent: ctx.signal,
    onError: (err, what) => console.error(`papaparse stage ${what} failed`, err),
  });
  // Registered first, so it runs last: the example's own cleanups, then the wrapper.
  life.onDispose(() => wrap.remove());

  const stage: Stage = {
    root,
    preview,
    bar,
    signal: life.signal,
    get disposed() {
      return life.disposed;
    },
    say(text, tone = 'info') {
      caption.textContent = text;
      caption.dataset['tone'] = tone;
    },
    every: life.every,
    after: life.after,
    wait: life.wait,
    play(script) {
      life.play(async () => {
        while (!life.disposed) await script(life.wait);
      });
    },
    cycle(items, ms, show, loop = preview) {
      let i = 0;
      const at = (n: number): void => {
        i = ((n % items.length) + items.length) % items.length;
        show(items[i]!, i);
      };
      at(0);
      if (loop && items.length > 1) stage.every(ms, () => at(i + 1));
      return at;
    },
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}
