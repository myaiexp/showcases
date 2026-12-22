// Shared billboard.js stage: chart box, panes, caption, log, controls and cleanup
//
// Every example is `export default bbExample(import.meta.url, (stage) => {…})` (shared/example.ts)
// and writes its own `const chart = stage.own(bb.generate({ bindto: stage.root, … }))`.
// The stage holds no billboard.js calls on purpose: what an example is about stays in its source.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import { interrupt } from 'd3';
import './setup.ts';
import { injectTheme, type ThemeName } from './theme.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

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

export interface Stage extends Lifecycle, BoundControls {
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

  // A card keeps 18px under the chart for its caption, so the axis is never covered.
  const height = preview ? 182 : (opts.height ?? 380);
  const light = theme !== 'dark';

  const { root: scene, width } = createScene(el, { preview, width: opts.width ?? 820 });
  // The scene does not clip: chart tooltips may reach past it.
  scene.style.overflow = 'visible';
  scene.style.padding = preview ? '0' : '12px 10px 6px';
  scene.style.background = light ? '#f7f7f4' : '#12151c';
  scene.style.color = light ? '#222' : '#d8dde8';
  if (!preview) scene.style.borderRadius = '10px';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:100%;height:${height}px;gap:${preview ? 4 : 10}px`;
  scene.append(root);
  const { box, bar, caption, say, info } = createChrome(el, scene, {
    preview,
    caption: 'prose',
    panel: width,
    hint: opts.hint,
    maxWidth: 820,
  });
  box.dataset['bbTheme'] = theme;
  // A card's caption is in flow under the chart, not over it, in the theme's own ink.
  if (preview) {
    caption!.style.cssText = `height:18px;width:100%;box-sizing:border-box;padding:0 6px;font:11px/18px ui-monospace,monospace;
      color:${light ? '#333' : '#c9cfdb'};text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
  }

  const { own } = createOwnership<Ownable>(
    life,
    (thing) => thing.destroy(),
    () => box.remove(),
  );
  // Registered after the ownership, so it runs before the charts are destroyed.
  life.onDispose(() => stopTransitions(box));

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

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    width,
    height,
    bar,
    preview,
    pane,
    own,
    say,
    info,
    log(line) {
      lines.push(line);
      if (lines.length > 8) lines.shift();
      info(lines.join('\n'));
    },
  };
}
