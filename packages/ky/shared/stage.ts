// Shared Ky stage: scene, caption, control bar, pretend server, card loop, cleanup
//
// Traps found while building the gallery (add to this list):
// - Cards must never touch the network. Every Ky call goes through a pretend server:
//   `const api = ky.extend({fetch: server.fetch})`, or `fetch: server.fetch` in ky.create().
//   ky.create() inherits nothing, so it needs the option again. A forgotten option fails
//   loudly for *.example hosts (shared/server.ts guards globalThis.fetch), so use hosts
//   like https://api.example in every URL.
// - A request in flight when the stage disposes rejects (the server's STOPPED AbortError).
//   Run requests inside `stage.task` or `stage.play`, which swallow anything thrown after
//   dispose, so an example never has to catch for cleanup's sake.
// - Ky retries GET with backoff 300, 600, 1200 ms by default and times out at 10 s. A card
//   loop that waits on a request must budget for both, or set `retry`/`timeout` itself.
// - Ky reads the body for HTTPError's `error.data`, so `error.response.json()` throws: use
//   error.data. The pretend server sets content-type for `json` and `text` replies.
// - Each exchange takes `latency` out, `delay` at the server and `latency` back (220+150+220
//   ms by default); timing examples set them on the server so the numbers are round.
// - onUploadProgress needs request streams: Firefox has none, so Ky silently skips it there.
//   Say so on screen rather than showing an empty bar. A Blob/string body reaches the server
//   as one chunk (progress jumps to 100%): prog-kit.ts `uploadBody` sends stream pieces where
//   the browser allows. A stream body has totalBytes 0 until the end.
// - Card captions are one line, ellipsised at ~40 characters: lead with the key fact.
// - `server.reset()` restarts the per-route counts (`req.n`), and `n` counts per route key,
//   not per URL; number attempts across routes with `server.requests.indexOf(req) + 1`.
// - Controls that run multi-step scripts go through req-kit.ts `serial` so clicks never overlap.
// - Pass `retry: 0` where the first failure must show. POST is not retried by default, but
//   ky.retry() from afterResponse skips the method check.
// - beforeRequest runs once, before the retry loop; afterResponse runs on every answer,
//   including Responses a hook made up. A beforeRequest throw is not retried but still
//   reaches beforeError. `.json()` after ky.stop throws a TypeError.
// - A hook that waits uses `stage.wait`, which rejects on dispose.
// - A `hang: true` reply with `timeout: false` waits for ever: abort its signal on dispose.
// - A handler's `headers` must be typed Record<string, string>; a `{}` branch fails tsc.
// - Searchparams: a key in both the input URL and the option is sent twice; null adds 'null'
//   beside the old value; only undefined removes. Request input ignores prefix and baseUrl.
// - ky.create() inherits no fetch. `baseUrl: ''` resolves against the page's own host.
// - Only unknown options (next, priority) reach fetch's init; `cache` goes into the Request.
// - A fire-and-forget request in a card loop needs its own .catch, or a rejection after
//   dispose is unhandled. STOPPED is an AbortError too: check `stage.disposed` before
//   counting an abort as the example's own.
// - `new Request(request, {body: formData})` keeps the old content-type and so the old
//   multipart boundary: delete the header first (form-data-in-hook shows the 400).
import { createLifecycle, isStopped } from '@/stage/lifecycle.ts';
import type { MountContext } from '@/types.ts';
import { createServer, STOPPED as SERVER_STOPPED, type Handler, type Server, type ServerOptions } from './server.ts';
import { wire, type Wire, type WireOptions } from './wire.ts';
import './ky.css';
import './panels.css';
import './timeline.css';

export interface StageOptions {
  /** One line under the scene in the full view, such as "Press Send". */
  hint?: string;
}

export type Tone = 'ok' | 'warn' | 'bad' | 'info';

export interface Stage {
  /** The scene: append the example's panels here. */
  root: HTMLElement;
  preview: boolean;
  /** Control bar above the scene, or null in a card. */
  bar: HTMLElement | null;
  /** Fires when the stage is disposed. */
  signal: AbortSignal;
  readonly disposed: boolean;
  /** Sets the plain-English line under the scene. */
  say(text: string, tone?: Tone): void;
  /** A pretend server, disposed with the stage. */
  server(routes?: Record<string, Handler>, opts?: ServerOptions): Server;
  /** The page-to-server picture for `server`, at the top of the scene. */
  wire(server: Server, opts?: WireOptions): Wire;
  /** A row of side-by-side panels in the scene. */
  row(): HTMLElement;
  /** Runs `fn` now; errors after dispose are dropped, others shown in the caption. */
  task(fn: () => Promise<void>): void;
  /** Calls `fn` every `ms` until dispose. Returns a cancel. */
  every(ms: number, fn: () => void): () => void;
  /** Resolves after `ms`; rejects (ending a `play` script) when the stage is disposed. */
  wait(ms: number): Promise<void>;
  /** Runs `script` over and over until dispose. */
  play(script: (wait: (ms: number) => Promise<void>) => Promise<void>): void;
  onDispose(fn: () => void): void;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const wrap = document.createElement('div');
  wrap.className = preview ? 'ky-wrap ky-card' : 'ky-wrap ky-full';
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'ky-bar';
    wrap.append(bar);
  }
  const root = document.createElement('div');
  root.className = 'ky-scene';
  const caption = document.createElement('div');
  caption.className = 'ky-caption';
  wrap.append(root, caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'ky-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);

  const report = (err: unknown, what = 'script'): void => {
    if (what === 'cleanup') {
      console.error('ky stage cleanup failed', err);
      return;
    }
    // Requests in flight at dispose reject with the server's own STOPPED, which is not the core's.
    if (life.disposed || isStopped(err) || err === SERVER_STOPPED) return;
    console.error('ky example failed', err);
    stage.say(`Example error: ${err instanceof Error ? err.message : String(err)}`, 'bad');
  };
  const life = createLifecycle({ label: 'ky', parent: ctx.signal, onError: report });
  // Registered first, so it runs last: servers and wires go first, then the wrapper.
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
    server(routes, serverOpts) {
      const s = createServer(routes, serverOpts);
      life.onDispose(s.dispose);
      return s;
    },
    wire(server, wireOpts) {
      const w = wire(root, server, wireOpts);
      root.prepend(w.el);
      life.onDispose(w.dispose);
      return w;
    },
    row() {
      const r = document.createElement('div');
      r.className = 'ky-row';
      root.append(r);
      return r;
    },
    task(fn) {
      fn().catch(report);
    },
    every: life.every,
    wait: life.wait,
    play(script) {
      life.play(async () => {
        while (!life.disposed) await script(life.wait);
      });
    },
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}
