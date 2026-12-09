// Shared NiiVue stage: canvas box, caption, controls, event log, card motion and WebGL cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then writes its own
// `const nv = stage.own(new Niivue({ ...stage.options, … }))`, `await nv.attachToCanvas(stage.canvas)`
// and its loads, and ends with `return stage.dispose`. Read shared/traps.md first, and add every
// trap you find to it.
import type { Niivue, NVConfigOptions } from '@niivue/niivue';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import './stage.css';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view canvas height in CSS px (default 480). Cards are always 200 tall. */
  height?: number;
  /** One line under the canvas in the full view, such as "Drag to rotate". */
  hint?: string;
}

/** What `own` frees: a Niivue instance, or anything with a destroy(). */
type Ownable = Niivue | { destroy(): void };

export interface Stage extends Lifecycle {
  /** The box the canvas sits in. Niivue sizes its canvas to fill it. */
  root: HTMLDivElement;
  /** The canvas to pass to `nv.attachToCanvas`. */
  canvas: HTMLCanvasElement;
  /** Options every `new Niivue({...})` spreads first: dark background, no drop target in cards. */
  options: Partial<NVConfigOptions>;
  preview: boolean;
  /** Control bar under the canvas, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  /** Frees `thing` on cleanup and returns it. A Niivue loses its listeners and its WebGL context. */
  own<T extends Ownable>(thing: T): T;
  /** Replaces the single canvas with `n` canvases side by side (or stacked), for multi-viewer examples. */
  canvases(n: number, direction?: 'row' | 'column'): HTMLCanvasElement[];
  /** Turns the 3D render slowly in cards (full views leave the mouse in charge). */
  spin(nv: Niivue, degreesPerSecond?: number): void;
  /** Sets the plain-English line under the canvas (an overlay line in cards). */
  say(text: string): void;
  /** Adds a line to the event log under the canvas (full view only; keeps the last 8). */
  log(text: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

const isNiivue = (thing: Ownable): thing is Niivue => typeof (thing as Niivue).attachToCanvas === 'function';

/** Removes a Niivue's listeners and observers, then gives its WebGL context back to the browser. */
function freeNiivue(nv: Niivue): void {
  nv.cleanup();
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = nv.gl;
  } catch {
    // Never attached: no context to free.
  }
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'niivue', parent: ctx.signal });

  const wrap = document.createElement('div');
  wrap.className = preview ? 'nv-wrap nv-card' : 'nv-wrap nv-full';
  const root = document.createElement('div');
  root.className = 'nv-scene';
  root.style.height = `${preview ? 200 : (opts.height ?? 480)}px`;
  const makeCanvas = (): HTMLCanvasElement => {
    const box = document.createElement('div');
    box.className = 'nv-box';
    const c = document.createElement('canvas');
    box.append(c);
    root.append(box);
    return c;
  };
  const canvas = makeCanvas();
  const caption = document.createElement('div');
  caption.className = 'nv-caption';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);

  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'nv-bar';
    wrap.append(bar);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'nv-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);
  let logEl: HTMLOListElement | null = null;

  // Registered first, so it runs last: owned viewers are freed after every other cleanup,
  // newest first, and only then does the stage's DOM go.
  const owned: Ownable[] = [];
  const free = (thing: Ownable): void => {
    try {
      if (isNiivue(thing)) freeNiivue(thing);
      else thing.destroy();
    } catch (err) {
      console.error('niivue: cleanup failed', err);
    }
  };
  life.onDispose(() => {
    for (const thing of owned.reverse()) free(thing);
    wrap.remove();
  });
  const signal = life.signal;

  const options: Partial<NVConfigOptions> = {
    backColor: [0.06, 0.06, 0.08, 1],
    loadingText: '',
    // Cards take no input and draw at 1x, which keeps software WebGL quick.
    dragAndDropEnabled: !preview,
    forceDevicePixelRatio: preview ? 1 : 0,
    logLevel: 'error',
  };

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    canvas,
    options,
    preview,
    bar,
    own(thing) {
      if (life.disposed) free(thing);
      else owned.push(thing);
      return thing;
    },
    canvases(n, direction = 'row') {
      root.replaceChildren();
      root.classList.toggle('nv-column', direction === 'column');
      const list = Array.from({ length: n }, makeCanvas);
      if (preview) root.append(caption);
      return list;
    },
    spin(nv, degreesPerSecond = 24) {
      if (!preview) return;
      // Software WebGL renders a volume slowly, so the card turns in ten steps a second.
      life.every(100, () => {
        const azimuth = (nv.scene.renderAzimuth + degreesPerSecond / 10) % 360;
        nv.setRenderAzimuthElevation(azimuth, nv.scene.renderElevation);
      });
    },
    say(text) {
      caption.textContent = text;
    },
    log(text) {
      if (preview) return;
      if (!logEl) {
        logEl = document.createElement('ol');
        logEl.className = 'nv-log';
        wrap.append(logEl);
      }
      const li = document.createElement('li');
      li.textContent = text;
      logEl.prepend(li);
      while (logEl.children.length > 8) logEl.lastElementChild?.remove();
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
