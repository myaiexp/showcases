// Paper Shaders stage: shader boxes, side panel, card pixel budgets, cleanup
//
// Traps found while building against @paper-design/shaders 0.0.82 are in ./traps.md (add to it).
// The ones every example meets:
// - Every uniform a fragment shader declares must be passed, sizing included: GLSL leaves a
//   missing uniform at 0, so a missing `u_scale` draws nothing and a missing `u_colorsCount`
//   draws one flat colour. `stage.own()` reads the program's active uniforms and throws (in
//   dev) naming any the example left out.
// - An image uniform must be a fully loaded <img> (ShaderMount throws otherwise); the
//   images in ./images.ts resolve decoded.
// - ShaderMount puts its canvas *inside* the element you pass, at z-index -1 under an
//   `isolation: isolate` parent, so children of `stage.box` draw on top of the shader.
import { ShaderMount } from '@paper-design/shaders';
import { h } from '@/ui/dom.ts';
import type { MountContext } from '@/types.ts';
import './stage.css';

export interface StageOptions {
  /** Captions for several shader boxes side by side; one box with no caption when left out. */
  panes?: readonly string[];
  /** Full-view box height in px (default 420). Cards are always 200px tall. */
  height?: number;
  /** Full view: a side panel for controls (default true; hidden while empty). */
  panel?: boolean;
  /** One line under the boxes in the full view. */
  hint?: string;
}

export interface Pane {
  /** The element to pass to `new ShaderMount(...)`. Its children draw above the shader. */
  box: HTMLDivElement;
  caption: HTMLDivElement | null;
}

export interface Stage extends Pane {
  preview: boolean;
  signal: AbortSignal;
  panes: Pane[];
  /** Full-view controls column, or null in a card. */
  panel: HTMLElement | null;
  /** The outer element: boxes, then panel. */
  root: HTMLDivElement;
  /** ShaderMount's `minPixelRatio` argument: 1 in cards, the docs' default 2 in full views. */
  minPixelRatio: number;
  /** ShaderMount's `maxPixelCount` argument: one card's worth of pixels in cards, the docs' default in full views. */
  maxPixelCount: number;
  /** Call right after `new ShaderMount(...)`: checks its uniforms, disposes it on cleanup. */
  own<T extends ShaderMount>(mount: T): T;
  /** Disposes an owned mount now, for examples that rebuild one. */
  release(mount: ShaderMount): void;
  /** Calls `frame(t, dt)` every animation frame (seconds since start, seconds since last) until dispose. */
  loop(frame: (t: number, dt: number) => void): void;
  every(ms: number, fn: () => void): void;
  after(ms: number, fn: () => void): void;
  onDispose(fn: () => void): void;
  dispose(): void;
}

/** Uniforms ShaderMount sets itself on every frame or resize. */
const MOUNT_UNIFORMS = new Set(['u_time', 'u_resolution', 'u_pixelRatio']);
const DEFAULT_MAX_PIXEL_COUNT = 1920 * 1080 * 4;

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview, signal } = ctx;
  const root = h('div', { class: `ps-stage ${preview ? 'ps-card' : 'ps-full'}` });
  const row = h('div', { class: 'ps-row' });
  root.append(row);
  if (!preview) row.style.height = `${opts.height ?? 420}px`;

  const panes: Pane[] = (opts.panes ?? [null]).map((text) => {
    const cell = h('div', { class: 'ps-cell' });
    const box = h('div', { class: 'ps-box' });
    cell.append(box);
    let caption: HTMLDivElement | null = null;
    if (text !== null) {
      caption = h('div', { class: 'ps-caption' }, text);
      cell.append(caption);
    }
    row.append(cell);
    return { box, caption };
  });

  let panel: HTMLElement | null = null;
  if (!preview && opts.panel !== false) {
    panel = h('div', { class: 'ps-panel' });
    root.append(panel);
  }
  if (!preview && opts.hint) root.append(h('div', { class: 'ps-hint' }, opts.hint));
  el.append(root);

  const owned = new Set<ShaderMount>();
  const timers: number[] = [];
  const disposers: (() => void)[] = [];
  let raf = 0;
  let disposed = false;

  const stage: Stage = {
    ...panes[0]!,
    preview,
    signal,
    panes,
    panel,
    root,
    minPixelRatio: preview ? 1 : 2,
    maxPixelCount: preview ? 280 * 200 : DEFAULT_MAX_PIXEL_COUNT,
    own(mount) {
      owned.add(mount);
      try {
        checkUniforms(mount);
      } catch (err) {
        // A throwing mount() returns no cleanup, so free the WebGL context here.
        stage.dispose();
        throw err;
      }
      return mount;
    },
    release(mount) {
      if (owned.delete(mount)) mount.dispose();
    },
    loop(frame) {
      const start = performance.now();
      let last = start;
      const tick = (now: number): void => {
        if (disposed) return;
        frame((now - start) / 1000, (now - last) / 1000);
        last = now;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    },
    every(ms, fn) {
      timers.push(window.setInterval(() => !disposed && fn(), ms));
    },
    after(ms, fn) {
      timers.push(window.setTimeout(() => !disposed && fn(), ms));
    },
    onDispose(fn) {
      disposers.push(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      for (const t of timers) {
        clearInterval(t);
        clearTimeout(t);
      }
      for (const fn of disposers.splice(0)) fn();
      for (const m of owned) m.dispose();
      owned.clear();
      root.remove();
    },
  };
  return stage;
}

interface MountInternals {
  gl: WebGL2RenderingContext;
  program: WebGLProgram | null;
  providedUniforms: Record<string, unknown>;
}

/**
 * Throws when the shader failed to compile or a declared uniform was left out. ShaderMount
 * only logs a compile error and silently draws a blank (or wrong) canvas for a missing
 * uniform, so without this a typo shows up as an empty card. Reads ShaderMount's private
 * fields, which are plain properties at run time.
 */
function checkUniforms(mount: ShaderMount): void {
  const { gl, program, providedUniforms } = mount as unknown as MountInternals;
  if (!program) throw new Error('Paper Shaders: the fragment shader did not compile (see the console)');
  const missing: string[] = [];
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)?.name.replace(/\[0\]$/, '');
    if (!name || MOUNT_UNIFORMS.has(name) || name in providedUniforms) continue;
    // ShaderMount sets `<image>AspectRatio` itself for each image uniform. The shared vertex
    // shader declares u_imageAspectRatio for every shader but uses it only for image UVs.
    if (name.endsWith('AspectRatio')) continue;
    missing.push(name);
  }
  if (missing.length === 0) return;
  const message = `Paper Shaders: uniforms left out, so GLSL reads them as 0: ${missing.join(', ')}`;
  if (import.meta.env.DEV) throw new Error(message);
  console.warn(message);
}
