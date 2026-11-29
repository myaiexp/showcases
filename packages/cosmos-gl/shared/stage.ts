// Shared cosmos.gl stage: graph box, own GPU device, caption, controls (lifecycle from src/stage)
// Read shared/traps.md (cosmos.gl traps found while building the gallery) first.
import type { Device } from '@luma.gl/core';
import { luma } from '@luma.gl/core';
import { webgl2Adapter } from '@luma.gl/webgl';
import type { Graph } from '@cosmos.gl/graph';
import { createLifecycle } from '@/stage/lifecycle.ts';
import type { MountContext } from '@/types.ts';
import { addButton, addSelect, addSlider, addToggle, type SelectOption } from './controls.ts';
import './stage.css';

export type Tone = 'ok' | 'warn' | 'bad' | 'info';

export interface StageOptions {
  /** One line under the graph in the full view, such as "Drag a point". */
  hint?: string;
  /** Graph height in the full view, px. Cards are always 200px. */
  height?: number;
  /** Background of the box behind the canvas (match the graph's backgroundColor). */
  background?: string;
}

export interface Stage {
  /** The div to hand `new Graph()`: the graph puts its canvas inside it. */
  div: HTMLDivElement;
  /** Scene row the graph sits in; append side panels here. */
  root: HTMLElement;
  preview: boolean;
  /** Control bar above the scene, or null in a card. */
  bar: HTMLElement | null;
  signal: AbortSignal;
  readonly disposed: boolean;
  /**
   * A luma.gl WebGL2 device on a fresh canvas, for `new Graph(div, config, stage.device())`.
   * The stage destroys it and loses its context on cleanup, after the graphs.
   */
  device(): Promise<Device>;
  /**
   * Cards only: re-frames `graph` with fitView every `ms` while its layout spreads, so a
   * 200px card keeps the whole graph in view. Does nothing in the full view.
   */
  refit(graph: Pick<Graph, 'fitView'>, ms?: number): void;
  /** Destroys `graph` on cleanup. Returns `graph`. */
  own<G extends Pick<Graph, 'destroy'>>(graph: G): G;
  /** Sets the plain-English line under the graph. */
  say(text: string, tone?: Tone): void;
  /** Calls `fn` every `ms` until disposed. Returns a cancel. */
  every(ms: number, fn: () => void): () => void;
  /** Calls `fn` once after `ms` unless disposed first. Returns a cancel. */
  after(ms: number, fn: () => void): () => void;
  /** Resolves after `ms`; rejects with STOPPED once the stage is disposed. */
  wait(ms: number): Promise<void>;
  /** Plays `steps` in order, holding `hold` ms after each, and loops until disposed. */
  cycle(steps: readonly Step[], hold?: number): void;
  /** Adds a text panel beside the graph (full view only); returns its <pre>, or null in a card. */
  side(): HTMLPreElement | null;
  button(label: string, onClick: () => void): HTMLButtonElement | null;
  slider(label: string, min: number, max: number, step: number, value: number, onInput: (v: number) => void): HTMLInputElement | null;
  toggle(label: string, checked: boolean, onChange: (on: boolean) => void): HTMLInputElement | null;
  select<T extends string>(label: string, options: readonly SelectOption<T>[], value: T, onChange: (v: T) => void): HTMLSelectElement | null;
  onDispose(fn: () => void): void;
  dispose(): void;
}

export interface Step {
  /** Caption while the step shows. */
  say?: string;
  run: () => unknown;
  /** Pause after this step, ms (overrides the cycle's hold). */
  hold?: number;
}

export { STOPPED } from '@/stage/lifecycle.ts';

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const wrap = document.createElement('div');
  wrap.className = preview ? 'cg-wrap cg-card' : 'cg-wrap cg-full';
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'cg-bar';
    wrap.append(bar);
  }
  const root = document.createElement('div');
  root.className = 'cg-scene';
  const div = document.createElement('div');
  div.className = 'cg-graph';
  if (!preview) div.style.height = `${opts.height ?? 420}px`;
  if (opts.background) div.style.background = opts.background;
  root.append(div);
  const caption = document.createElement('div');
  caption.className = 'cg-caption';
  wrap.append(root, caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'cg-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);

  const graphs: Pick<Graph, 'destroy'>[] = [];
  const devices: { canvas: HTMLCanvasElement; device: Promise<Device> }[] = [];
  const life = createLifecycle({
    label: 'cosmos.gl',
    parent: ctx.signal,
    // Only cycle() runs a script: say what stopped it, in the caption as well as the log.
    onError(err, what) {
      console.error(`cosmos.gl ${what} failed`, err);
      if (what === 'script') stage.say(`Stopped: ${err instanceof Error ? err.message : String(err)}`, 'bad');
    },
  });
  // Registered first, so it runs last: the example's own cleanups, then graphs, then devices, then the wrapper.
  life.onDispose(() => {
    for (const graph of graphs) {
      try {
        graph.destroy();
      } catch (err) {
        console.error('cosmos.gl destroy failed', err);
      }
    }
    for (const { canvas, device } of devices) {
      device.then(
        (d) => {
          d.destroy();
          canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
        },
        (err: unknown) => console.error('cosmos.gl device creation failed', err),
      );
    }
    wrap.remove();
  });

  const stage: Stage = {
    div,
    root,
    preview,
    bar,
    signal: life.signal,
    get disposed() {
      return life.disposed;
    },
    device() {
      const canvas = document.createElement('canvas');
      const device = luma.createDevice({
        type: 'webgl',
        adapters: [webgl2Adapter],
        webgl: { antialias: false },
        createCanvasContext: { canvas, useDevicePixels: true, autoResize: true },
      });
      devices.push({ canvas, device });
      return device;
    },
    refit(graph, ms = 2500) {
      if (!preview) return;
      stage.every(ms, () => graph.fitView(Math.min(800, ms / 2), 0.12));
    },
    own(graph) {
      graphs.push(graph);
      return graph;
    },
    say(text, tone = 'info') {
      caption.textContent = text;
      caption.dataset['tone'] = tone;
    },
    every: life.every,
    after: life.after,
    wait: life.wait,
    cycle(steps, hold = 2600) {
      life.play(async () => {
        for (;;) {
          for (const step of steps) {
            if (step.say !== undefined) stage.say(step.say);
            await step.run();
            await life.wait(step.hold ?? hold);
          }
        }
      });
    },
    side() {
      if (preview) return null;
      const panel = document.createElement('div');
      panel.className = 'cg-side';
      const pre = document.createElement('pre');
      panel.append(pre);
      root.append(panel);
      return pre;
    },
    button: (label, onClick) => (bar ? addButton(bar, label, onClick, life.signal) : null),
    slider: (label, min, max, step, value, onInput) =>
      bar ? addSlider(bar, label, min, max, step, value, onInput, life.signal) : null,
    toggle: (label, checked, onChange) => (bar ? addToggle(bar, label, checked, onChange, life.signal) : null),
    select: (label, options, value, onChange) =>
      bar ? addSelect(bar, label, options, value, onChange, life.signal) : null,
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}
