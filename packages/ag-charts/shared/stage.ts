// Shared AG Charts stage: chart box, card scaling, controls, log and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then writes its own
// `stage.own(AgCharts.create({ ...stage.options, … }))` and ends with `return stage.dispose`.
// The stage holds no chart options on purpose: the series, axes and styling an example is
// about stay in its source. Read shared/traps.md first, and add every trap you find to it.
import type { AgChartThemeName } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import './setup.ts';
import './stage.css';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

/** A card draws the chart larger than the card and shrinks it by this factor to fit 280×200. */
const CARD_SCALE = 0.6;

export interface StageOptions {
  /** Full-view chart height in CSS px (default 460). Cards are always 200 tall. */
  height?: number;
  /** Full-view width cap in CSS px (default 900). */
  width?: number;
  /** One line under the chart in the full view, such as "Hover a bar". */
  hint?: string;
}

export interface Stage extends Lifecycle {
  /** The chart's container element. It is sized by the stage; the chart fills it. */
  root: HTMLDivElement;
  /** Options every chart spreads first: its container and the dark stock theme. */
  options: { container: HTMLDivElement; theme: AgChartThemeName };
  /** Size of the chart's box in CSS px, before a card's scaling. */
  width: number;
  height: number;
  preview: boolean;
  /** Control bar under the chart, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  /** Destroys `thing` on cleanup (an AgChartInstance) and returns it. Newest first. */
  own<T extends { destroy(): void }>(thing: T): T;
  /** Destroys an owned `thing` now (a chart being rebuilt) and forgets it. */
  drop(thing: { destroy(): void }): void;
  /** Sets the plain-English line under the chart (an overlay line in cards). */
  say(text: string): void;
  /** Adds a line to the event log under the chart (full view only; keeps the last 8). */
  log(text: string): void;
  /**
   * Splits the chart box into `n` side-by-side (or stacked) boxes, for examples that compare
   * charts. Each box is a container to pass as `container`.
   */
  split(n: number, direction?: 'row' | 'column'): HTMLDivElement[];
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'ag-charts', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 900);
  const outerW = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 900));
  const outerH = preview ? 200 : (opts.height ?? 460);
  const scale = preview ? CARD_SCALE : 1;
  const width = Math.floor(outerW / scale);
  const height = Math.floor(outerH / scale);

  const wrap = document.createElement('div');
  wrap.className = preview ? 'acs-wrap acs-card' : 'acs-wrap acs-full';
  const scene = document.createElement('div');
  scene.className = 'acs-scene';
  scene.style.width = `${outerW}px`;
  scene.style.height = `${outerH}px`;
  const root = document.createElement('div');
  root.className = 'acs-chart';
  root.style.width = `${width}px`;
  root.style.height = `${height}px`;
  if (scale !== 1) root.style.transform = `scale(${scale})`;
  scene.append(root);
  const caption = document.createElement('div');
  caption.className = 'acs-caption';
  wrap.append(scene);
  if (preview) scene.append(caption);
  else wrap.append(caption);

  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'acs-bar';
    wrap.append(bar);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'acs-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);
  let logEl: HTMLOListElement | null = null;

  // Registered first, so it runs last: owned charts are destroyed after every other cleanup,
  // newest first, and only then does the stage's DOM go.
  const owned: { destroy(): void }[] = [];
  life.onDispose(() => {
    for (const thing of owned.reverse()) {
      try {
        thing.destroy();
      } catch (err) {
        console.error('ag-charts: destroy failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    options: { container: root, theme: 'ag-default-dark' },
    width,
    height,
    preview,
    bar,
    own(thing) {
      if (life.disposed) thing.destroy();
      else owned.push(thing);
      return thing;
    },
    drop(thing) {
      const i = owned.indexOf(thing);
      if (i < 0) return;
      owned.splice(i, 1);
      thing.destroy();
    },
    say(text) {
      caption.textContent = text;
      caption.style.display = text ? 'block' : 'none';
    },
    log(text) {
      if (preview) return;
      if (!logEl) {
        logEl = document.createElement('ol');
        logEl.className = 'acs-log';
        (bar ?? caption).after(logEl);
      }
      const li = document.createElement('li');
      li.textContent = text;
      logEl.prepend(li);
      while (logEl.children.length > 8) logEl.lastElementChild?.remove();
    },
    split(n, direction = 'row') {
      root.classList.add('acs-split');
      root.style.flexDirection = direction;
      return Array.from({ length: n }, () => {
        const box = document.createElement('div');
        box.className = 'acs-pane';
        root.append(box);
        return box;
      });
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
