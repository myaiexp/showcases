// Shared billboard.js stage: chart box, panes, caption, log, controls and cleanup
//
// Every example is `export default bbExample(import.meta.url, (stage) => {…})` (shared/example.ts)
// and writes its own `const chart = stage.own(bb.generate({ bindto: stage.root, … }))`.
// The stage holds no billboard.js calls on purpose: what an example is about stays in its source.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { interrupt } from 'd3';
import * as controls from '@/ui/controls.ts';
import './setup.ts';
import { injectTheme, type ThemeName } from './theme.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view chart height in CSS px (default 380). Cards are always 200 tall. */
  height?: number;
  /** Full-view width cap in CSS px (default 820). */
  width?: number;
  /** How panes made with `pane()` are laid out (default 'row'). */
  direction?: 'row' | 'column';
  /** The billboard.js theme stylesheet the charts get (default 'dark'). */
  theme?: ThemeName;
  /** One line under the scene in the full view, such as "Click a legend item". */
  hint?: string;
}

export interface PaneOptions {
  /** Flex weight against the other panes (default 1). */
  grow?: number;
  /** A small tag in the pane's top-left corner. */
  label?: string;
}

/** Anything with `destroy()`: a chart from `bb.generate`, a plugin. */
export type Ownable = { destroy(): unknown };

export interface Stage extends Lifecycle {
  /** The chart box, sized in px: `bindto: stage.root` for a one-chart example. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×180 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /**
   * A new sized cell in the scene for one more chart or element (`bindto: stage.pane()`).
   * Make every pane before the first `bb.generate`: a chart reads its height once, from the flex layout.
   */
  pane(o?: PaneOptions): HTMLDivElement;
  /** Destroys `thing` on cleanup (after every onDispose callback, newest first) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /** Sets the plain-English line under the scene (a small line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
  /** Adds a line to the readout, keeping the newest 8: for event callbacks. */
  log(line: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

/**
 * Interrupts every d3 transition scheduled on `root` and its descendants. billboard.js names its
 * transitions at random and `destroy()` interrupts only unnamed ones on the svg's first child, so a
 * running transition (a pie slice expanding, an arc tween) would tick on after destroy and throw on
 * the nulled chart state (traps.md). A transition's schedule lives on its node, so d3's own
 * interrupt() stops it whichever copy of d3 started it.
 */
function stopTransitions(root: Element): void {
  type Scheduled = Element & { __transition?: Record<string, { name: string }> };
  for (const node of [root, ...root.querySelectorAll('*')] as Scheduled[]) {
    const schedules = node.__transition;
    if (!schedules) continue;
    for (const name of new Set(Object.values(schedules).map((s) => s.name))) interrupt(node, name);
  }
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'billboard.js', parent: ctx.signal });
  const theme = opts.theme ?? 'dark';
  injectTheme(document, theme);

  const avail = el.clientWidth || (preview ? 280 : 820);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 820));
  // A card keeps 18px under the chart for its caption, so the axis is never covered.
  const height = preview ? 182 : (opts.height ?? 380);
  const light = theme !== 'dark';

  const wrap = document.createElement('div');
  wrap.dataset['bbTheme'] = theme;
  wrap.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:${preview ? 0 : 10}px;width:100%`;
  const scene = document.createElement('div');
  scene.style.cssText = `position:relative;width:${width}px;flex:none;box-sizing:border-box;
    padding:${preview ? '0' : '12px 10px 6px'};border-radius:${preview ? 0 : 10}px;
    background:${light ? '#f7f7f4' : '#12151c'};color:${light ? '#222' : '#d8dde8'}`;
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:100%;height:${height}px;gap:${preview ? 4 : 10}px`;
  scene.append(root);
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? `height:18px;width:100%;box-sizing:border-box;padding:0 6px;font:11px/18px ui-monospace,monospace;
       color:${light ? '#333' : '#c9cfdb'};text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:820px;min-height:1.45em';
  if (preview) scene.append(caption);
  wrap.append(scene);
  if (!preview) wrap.append(caption);

  let panel: HTMLPreElement | null = null;
  if (!preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `margin:0;padding:8px 12px;max-width:${width}px;width:100%;box-sizing:border-box;
      max-height:220px;overflow:auto;font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);
      background:var(--bg-surface);border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;display:none`;
    wrap.append(panel);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:820px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:820px';
    wrap.append(bar);
  }
  el.append(wrap);

  // Registered first, so it runs last: charts are destroyed after every other cleanup.
  const owned: Ownable[] = [];
  life.onDispose(() => {
    stopTransitions(wrap);
    for (const thing of owned.splice(0).reverse()) {
      try {
        thing.destroy();
      } catch (err) {
        console.error('billboard.js: cleanup failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  function pane(o: PaneOptions = {}): HTMLDivElement {
    // billboard.js sizes a chart from its element's computed px height, so a pane is a flex
    // cell of the fixed-height root and gets its height from the flex layout.
    root.style.display = 'flex';
    root.style.flexDirection = opts.direction ?? 'row';
    const cell = document.createElement('div');
    cell.style.cssText = `position:relative;flex:${o.grow ?? 1} 1 0;min-width:0;min-height:0`;
    if (o.label) {
      // The chart box is a flex item under the tag: billboard.js sets `position: relative` on
      // the element it binds to, so an absolutely inset box would lose its height.
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      const tag = document.createElement('div');
      tag.textContent = o.label;
      tag.style.cssText = `flex:none;padding-left:4px;pointer-events:none;
        font:${preview ? 10 : 11}px/1.3 ui-monospace,monospace;color:${light ? '#555' : '#9aa3b5'}`;
      const box = document.createElement('div');
      box.style.cssText = 'flex:1 1 0;min-height:0';
      cell.append(tag, box);
      root.append(cell);
      return box;
    }
    root.append(cell);
    return cell;
  }

  const lines: string[] = [];
  function info(text: string): void {
    if (!panel) return;
    panel.textContent = text;
    panel.style.display = text ? 'block' : 'none';
  }

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    width,
    height,
    bar,
    preview,
    pane,
    own(thing) {
      if (life.disposed) thing.destroy();
      else owned.push(thing);
      return thing;
    },
    say(text) {
      caption.textContent = text;
    },
    info,
    log(line) {
      lines.push(line);
      if (lines.length > 8) lines.shift();
      info(lines.join('\n'));
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
