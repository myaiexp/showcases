// Runs one compiled raylib program in its own iframe, raylib's web shell
import type { Mount, MountContext } from '@/types.ts';
import frameUrl from './frame.html?url';
import './stage.css';

/**
 * Each example is a C program (main.c) built by `pnpm raylib-build` into build/program.js
 * (Emscripten's glue) and build/program.wasm. The program runs the way raylib's own
 * src/shell.html runs it: a page with one `canvas#canvas`, a global `Module`, then the glue
 * as a classic script. That page is an iframe, because the program owns its whole window:
 * GLFW and raylib's web platform listen on `window` and `document` (keys, resize,
 * visibility, fullscreen), and the main loop, the WebGL context and miniaudio's
 * AudioContext all live until the page goes. Removing the iframe ends all of them.
 *
 * Cards pass `--preview` in argv, which every program reads to run without input and
 * without starting audio. The host also holds every AudioContext in a card suspended.
 */

export interface RaylibOptions {
  /** Largest width the full view shows the canvas at, px. Default: the canvas's own width. */
  maxWidth?: number;
}

/** What Emscripten's classic glue reads from the global `Module` before it starts. */
interface ModuleConfig {
  canvas: HTMLCanvasElement;
  arguments: string[];
  locateFile(path: string): string;
  print(text: string): void;
  printErr(text: string): void;
  onAbort(what: unknown): void;
  onRuntimeInitialized(): void;
}

type FrameWindow = Window & typeof globalThis & { Module?: ModuleConfig };

function aborted(): DOMException {
  return new DOMException('unmounted', 'AbortError');
}

/** Waits for p, or rejects as soon as the signal aborts. */
function race<T>(p: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(aborted());
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => reject(aborted());
    signal.addEventListener('abort', onAbort, { once: true });
    p.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}

/**
 * Wraps the frame's AudioContext so the host can close every context the program makes.
 * In a card each context is suspended at once and resume() does nothing, so a card is
 * silent even if a program starts audio by mistake.
 */
function trackAudio(win: FrameWindow, preview: boolean): AudioContext[] {
  const made: AudioContext[] = [];
  const Native = win.AudioContext;
  if (!Native) return made;
  class Tracked extends Native {
    constructor(opts?: AudioContextOptions) {
      super(opts);
      made.push(this);
      if (preview) void super.suspend().catch(() => {});
    }
    override resume(): Promise<void> {
      return preview ? Promise.resolve() : super.resume();
    }
  }
  Object.defineProperty(win, 'AudioContext', { value: Tracked, configurable: true, writable: true });
  Object.defineProperty(win, 'webkitAudioContext', { value: Tracked, configurable: true, writable: true });
  return made;
}

/** The full view's log of what the program printed (raylib's TraceLog goes to stdout). */
function programLog(el: HTMLElement): (line: string) => void {
  const details = document.createElement('details');
  details.className = 'rls-log';
  const summary = document.createElement('summary');
  summary.textContent = 'Program output';
  const pre = document.createElement('pre');
  details.append(summary, pre);
  el.append(details);
  let lines = 0;
  return (line) => {
    // raylib logs a burst at start-up and little after; cap it so a chatty loop cannot grow it forever.
    if (++lines > 400) return;
    pre.append(`${line}\n`);
  };
}

/**
 * The example's whole main.ts: `export default raylibExample(programUrl, wasmUrl)`, with
 * both URLs imported from ./build with `?url`.
 */
export function raylibExample(program: string, wasm: string, opts: RaylibOptions = {}): Mount {
  return (el, ctx) => mountProgram(el, ctx, program, wasm, opts);
}

async function mountProgram(el: HTMLElement, ctx: MountContext, program: string, wasm: string, opts: RaylibOptions): Promise<() => void> {
  const { preview, signal } = ctx;
  const view = document.createElement('div');
  view.className = preview ? 'rls-view rls-card' : 'rls-view';
  const iframe = document.createElement('iframe');
  iframe.title = 'raylib program';
  iframe.src = frameUrl;
  // Pointer lock and fullscreen are raylib features (DisableCursor, ToggleFullscreen).
  iframe.allow = 'fullscreen';
  view.append(iframe);
  el.append(view);
  const log = preview ? null : programLog(el);

  let canvas: HTMLCanvasElement | null = null;
  let audio: AudioContext[] = [];
  let sizeWatch: MutationObserver | null = null;
  let failed = false;
  let done = false;

  const teardown = (): void => {
    if (done) return;
    done = true;
    sizeWatch?.disconnect();
    for (const ac of audio) void ac.close().catch(() => {});
    try {
      // The context dies with the iframe's document eventually; losing it now frees it at once.
      const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch (err) {
      console.error('raylib stage: freeing the WebGL context failed', err);
    }
    iframe.remove();
    view.remove();
    el.querySelector(':scope > .rls-log')?.remove();
  };

  /** A crash after start-up: say so over the view. Emscripten has already stopped the loop. */
  const fail = (err: unknown): void => {
    if (failed || done) return;
    failed = true;
    const box = document.createElement('div');
    box.className = 'rls-error';
    box.textContent = `The program stopped: ${err instanceof Error ? err.message : String(err)}`;
    view.append(box);
    console.error('raylib example failed', err);
  };

  try {
    await race(new Promise<void>((resolve) => iframe.addEventListener('load', () => resolve(), { once: true })), signal);
    const win = iframe.contentWindow as FrameWindow | null;
    const doc = iframe.contentDocument;
    canvas = doc?.getElementById('canvas') as HTMLCanvasElement | null;
    if (!win || !doc || !canvas) throw new Error('the program iframe has no canvas');
    audio = trackAudio(win, preview);
    win.addEventListener('error', (e) => fail(e.error ?? e.message));
    win.addEventListener('unhandledrejection', (e) => fail(e.reason));

    // The full view takes the program's own aspect once InitWindow() sizes the canvas.
    const fit = (): void => {
      if (preview || !canvas || canvas.width === 0) return;
      view.style.aspectRatio = `${canvas.width} / ${canvas.height}`;
      view.style.maxWidth = `${opts.maxWidth ?? canvas.width}px`;
    };
    sizeWatch = new MutationObserver(fit);
    sizeWatch.observe(canvas, { attributes: true, attributeFilter: ['width', 'height'] });

    const started = new Promise<void>((resolve, reject) => {
      const target = canvas as HTMLCanvasElement;
      win.Module = {
        canvas: target,
        arguments: preview ? ['--preview'] : [],
        locateFile: (path) => (path.endsWith('.wasm') ? wasm : path),
        print: (text) => log?.(text),
        printErr: (text) => {
          log?.(text);
          if (!preview) console.warn(`raylib program: ${text}`);
        },
        onAbort: (what) => {
          fail(what);
          reject(what instanceof Error ? what : new Error(String(what)));
        },
        onRuntimeInitialized: () => resolve(),
      };
      const script = doc.createElement('script');
      script.src = program;
      script.addEventListener('error', () => reject(new Error(`could not load ${program}`)), { once: true });
      doc.body.append(script);
    });
    await race(started, signal);
    fit();
    // Keys go to the focused window; the full view takes focus so the program hears them at once.
    if (!preview) canvas.focus({ preventScroll: true });
  } catch (err) {
    teardown();
    throw err;
  }
  signal.addEventListener('abort', teardown, { once: true });
  return teardown;
}
