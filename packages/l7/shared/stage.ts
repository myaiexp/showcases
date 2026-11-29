// Shared L7 stage: map box, scene ownership, WebGL release, card loops, teardown
import type { Scene } from '@antv/l7';
import type { MountContext } from '@/types.ts';
import { controlBar } from './controls.ts';
import { createGhost, type Ghost } from './ghost.ts';
import './stage.css';

/**
 * L7 2.29.1 traps found while building this gallery are in ./traps.md: read it before
 * building an example and add to it. The ones that shape this file: scene.destroy() never
 * frees the WebGL context (dispose loses it), and the default logo is a remote image, so
 * every Scene sets logoVisible: false.
 */

export interface StageOptions {
  /** Height of the map box in the full view, px. Default 460. */
  height?: number;
}

export interface Stage {
  readonly preview: boolean;
  /** The map box: pass it as the Scene's `id`. */
  readonly container: HTMLDivElement;
  /** The row above the map in the full view; null in cards. Hidden while empty. */
  readonly bar: HTMLElement | null;
  /** Owns the scene (destroyed and its context freed on dispose) and resolves on 'loaded'. */
  ready(scene: Scene): Promise<Scene>;
  /** A text line under the map in the full view (null in cards), for event payloads. */
  readout(): HTMLPreElement | null;
  /** A synthetic pointer on the map, for cards. Coordinates are px in the map box. */
  ghost(scene: Scene): Ghost;
  /** Calls fn(i) every ms (i from 1) until disposed. */
  every(ms: number, fn: (i: number) => void): void;
  /** Calls fn(seconds since start) on every animation frame until disposed. */
  frame(fn: (t: number) => void): void;
  /** Registers a teardown that runs before the scenes are destroyed. */
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

/** Frees the WebGL context behind an L7 canvas once L7 has finished its own teardown. */
function releaseContext(box: HTMLElement): void {
  for (const canvas of box.querySelectorAll<HTMLCanvasElement>('.l7-scene > canvas')) {
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null;
    // L7 destroys its renderer on a timeout after scene.destroy(); lose the context after it.
    if (gl) setTimeout(() => gl.getExtension('WEBGL_lose_context')?.loseContext(), 50);
  }
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const bar = preview ? null : controlBar(el);
  const container = document.createElement('div');
  container.className = preview ? 'l7s-map l7s-card' : 'l7s-map';
  if (!preview && opts.height) container.style.height = `${opts.height}px`;
  el.append(container);

  const scenes: Scene[] = [];
  const stops: (() => void)[] = [];
  const waiting = new Set<() => void>();
  let disposed = false;
  let readoutEl: HTMLPreElement | null = null;
  let ghostGuard = false;

  const stage: Stage = {
    preview,
    container,
    bar,
    ready(scene) {
      scenes.push(scene);
      if (disposed) {
        scene.destroy();
        return Promise.reject(new DOMException('unmounted', 'AbortError'));
      }
      return new Promise<Scene>((resolve, reject) => {
        const abort = (): void => reject(new DOMException('unmounted', 'AbortError'));
        waiting.add(abort);
        scene.on('loaded', () => {
          waiting.delete(abort);
          if (!disposed) resolve(scene);
        });
      });
    },
    readout() {
      if (preview) return null;
      if (!readoutEl) {
        readoutEl = document.createElement('pre');
        readoutEl.className = 'l7s-readout';
        el.append(readoutEl);
      }
      return readoutEl;
    },
    ghost(scene) {
      if (!ghostGuard) {
        // A card is an <a>: an untrusted click bubbling through it would open the example.
        ghostGuard = true;
        const guard = (e: Event): void => {
          if (!e.isTrusted) e.preventDefault();
        };
        container.addEventListener('click', guard);
        stops.push(() => container.removeEventListener('click', guard));
      }
      const ghost = createGhost(container, scene, preview);
      stops.push(() => ghost.remove());
      return ghost;
    },
    every(ms, fn) {
      let i = 0;
      const timer = setInterval(() => {
        if (disposed) return;
        try {
          fn(++i);
        } catch (err) {
          console.error('l7 stage: a timed step failed', err);
        }
      }, ms);
      stops.push(() => clearInterval(timer));
    },
    frame(fn) {
      const start = performance.now();
      let raf = 0;
      const tick = (now: number): void => {
        if (disposed) return;
        fn((now - start) / 1000);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      stops.push(() => cancelAnimationFrame(raf));
    },
    onDispose: (fn) => stops.push(fn),
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const abort of waiting) abort();
      waiting.clear();
      for (const stop of stops.splice(0)) {
        try {
          stop();
        } catch (err) {
          console.error('l7 stage: a teardown failed', err);
        }
      }
      releaseContext(container);
      for (const scene of scenes.splice(0)) {
        try {
          scene.destroy();
        } catch (err) {
          console.error('l7 stage: scene.destroy failed', err);
        }
      }
      container.remove();
      readoutEl?.remove();
      bar?.remove();
    },
  };
  ctx.signal.addEventListener('abort', () => stage.dispose(), { once: true });
  return stage;
}
