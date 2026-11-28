// Shared CesiumJS stage: container, credits, controls, loops, teardown
import type { CesiumWidget, Viewer } from 'cesium';
import type { MountContext } from '@/types.ts';
import { controlBar } from './controls.ts';
import './setup.ts';
import './stage.css';

/**
 * Every example writes its own `new CesiumWidget(stage.container, {...})` (or `new Viewer`),
 * with `baseLayer: naturalEarth()` from ./setup.ts and `creditContainer: stage.credits`, and
 * passes it straight to `stage.own()`. Traps found while building the gallery are in
 * ./traps.md: read it before adding an example.
 */
export type Widget = CesiumWidget | Viewer;

export interface Stage {
  /** Hand this to the widget constructor. 200px tall in a card. */
  container: HTMLDivElement;
  /** Pass as `creditContainer`: under the globe in the full view, hidden in a card. */
  credits: HTMLDivElement;
  /** Outer column (globe, credits, bar): append read-outs here. */
  box: HTMLDivElement;
  /** Full view only: the row under the globe for controls (null in a card). */
  bar: HTMLDivElement | null;
  preview: boolean;
  signal: AbortSignal;
  width: number;
  height: number;
  /** Call right after construction: caps a card's frame rate and memory, destroys it and frees its WebGL context. */
  own<W extends Widget>(widget: W): W;
  /** Calls `frame(dt, t)` (seconds) every animation frame until dispose. */
  loop(frame: (dt: number, t: number) => void): void;
  /** Calls `fn(i)` every `ms` until dispose (i counts from 1). */
  every(ms: number, fn: (i: number) => unknown): void;
  /** Calls `fn` once after `ms`, unless disposed first. */
  after(ms: number, fn: () => unknown): void;
  /** Runs `fn` on dispose, before the widgets are destroyed. */
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export interface StageOptions {
  /** Full-view height in px (default 460). Cards are always 200. */
  height?: number;
}

/** Frame rate of a card's render loop: Cesium draws every frame, and six cards share a CPU-rendered page. */
const CARD_FPS = 24;

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview, signal } = ctx;
  const box = document.createElement('div');
  box.className = preview ? 'cz-box cz-box-card' : 'cz-box';
  el.append(box);

  const height = preview ? 200 : (opts.height ?? 460);
  const container = document.createElement('div');
  container.className = 'cz-globe';
  container.style.height = `${height}px`;
  box.append(container);
  const width = Math.round(container.clientWidth || (preview ? 280 : 720));

  const credits = document.createElement('div');
  credits.className = 'cz-credits';
  if (preview) credits.hidden = true;
  box.append(credits);
  const bar = preview ? null : controlBar(box);

  let disposed = false;
  let raf = 0;
  const frames: ((dt: number, t: number) => void)[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  const disposers: (() => void)[] = [];
  const widgets: Widget[] = [];
  const guard = (fn: () => unknown): void => {
    if (disposed) return;
    try {
      const out = fn();
      if (out instanceof Promise) out.catch((err) => disposed || console.error(err));
    } catch (err) {
      console.error(err);
    }
  };

  let last = 0;
  let start = 0;
  const tick = (now: number): void => {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    if (!start) start = last = now;
    const dt = (now - last) / 1000;
    last = now;
    for (const f of frames) guard(() => f(dt, (now - start) / 1000));
  };

  const stage: Stage = {
    container,
    credits,
    box,
    bar,
    preview,
    signal,
    width,
    height,
    own(widget) {
      widgets.push(widget);
      if (preview) {
        widget.targetFrameRate = CARD_FPS;
        // Memory: 4× MSAA render targets and a 100-tile terrain cache add up across six cards.
        widget.scene.msaaSamples = 1;
        if (widget.scene.globe) widget.scene.globe.tileCacheSize = 24;
        // Cards take no pointer input; this also keeps a stray wheel event from moving the camera.
        widget.scene.screenSpaceCameraController.enableInputs = false;
      }
      return widget;
    },
    loop(frame) {
      frames.push(frame);
      if (!raf) raf = requestAnimationFrame(tick);
    },
    every(ms, fn) {
      let i = 0;
      timers.push(setInterval(() => guard(() => fn(++i)), ms));
    },
    after(ms, fn) {
      timers.push(setTimeout(() => guard(fn), ms));
    },
    onDispose(fn) {
      disposers.push(fn);
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      for (const t of timers) clearInterval(t);
      for (const fn of disposers.reverse()) {
        try {
          fn();
        } catch (err) {
          console.error(err);
        }
      }
      for (const w of widgets.reverse()) release(w);
      box.remove();
    },
  };
  signal.addEventListener('abort', () => stage.dispose(), { once: true });
  return stage;
}

/**
 * `destroy()` frees Cesium's buffers and textures but keeps the canvas's WebGL context, so
 * cards mounting and unmounting while the reader scrolls would run out of contexts. The
 * context is looked up before destroy (getContext returns the existing one) and lost after.
 */
function release(widget: Widget): void {
  const canvas = widget.canvas;
  const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  try {
    if (!widget.isDestroyed()) widget.destroy();
  } catch (err) {
    console.error(err);
  }
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
}
