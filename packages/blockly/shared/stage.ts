// Shared Blockly stage: workspace box, card scaling, side panes, controls, cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then writes its own
// `const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, … }))`
// and ends with `return stage.dispose`. The stage holds no block, toolbox or generator code on
// purpose: what an example is about stays in its source. Read shared/traps.md first, and add
// every trap you find to it.
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import { MEDIA, THEME } from './setup.ts';
import './stage.css';

export { STOPPED } from '@/stage/lifecycle.ts';

/** A card draws the stage at full size and shrinks it by this factor to fit 280×200. */
const CARD_SCALE = 0.5;

export interface StageOptions {
  /** Full-view height in CSS px (default 520). Cards are always 200 tall. */
  height?: number;
  /** Full-view width cap in CSS px (default 980). */
  width?: number;
  /** One line under the stage in the full view, such as "Drag a block from the toolbox". */
  hint?: string;
}

type Freeable = { dispose(): void } | { destroy(): void };

export interface Stage extends Lifecycle, BoundControls {
  /** The injection div: pass it to `Blockly.inject(stage.root, …)`. It fills what the panes leave. */
  root: HTMLDivElement;
  /**
   * Options every workspace spreads first: the local media folder (the sprites and cursors CSS
   * is injected once per page from the first workspace's path), the dark theme, and no sounds
   * in a card. An example that is about one of these sets it after the spread.
   */
  options: Pick<Blockly.BlocklyOptions, 'media' | 'theme' | 'sounds'>;
  /** Size of the stage in CSS px, before a card's scaling. */
  width: number;
  height: number;
  preview: boolean;
  /** Control bar under the stage, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  /** Disposes (or destroys) `thing` on cleanup and returns it; workspaces are kept sized to the box. */
  own<T extends Freeable>(thing: T): T;
  /** Disposes an owned `thing` now (a workspace being rebuilt) and forgets it. */
  drop(thing: Freeable): void;
  /**
   * A scripted demo step every `ms`, for showing interaction without input. It runs for the
   * whole life of a card; in the full view it stops at the reader's first pointer or key press
   * in the stage, so it never undoes their edits. Returns a stop function.
   */
  demo(ms: number, fn: (i: number) => void): () => void;
  /** Sets the plain-English line under the stage (an overlay line in cards). */
  say(text: string): void;
  /** Adds a line to the event log under the stage (full view only; keeps the last 8). */
  log(text: string): void;
  /**
   * A column beside the workspace for what the blocks produce: generated code, a drawing, a
   * result. Created on first call (`width` CSS px, default 300); it scales with the stage in a card.
   */
  aside(width?: number): HTMLDivElement;
  /** A titled code box in the aside: set its `textContent` to show generated code. */
  code(title: string, width?: number): HTMLPreElement;
}

function free(thing: Freeable): void {
  if ('dispose' in thing) thing.dispose();
  else thing.destroy();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'blockly', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 980);
  const outerW = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 980));
  const outerH = preview ? 200 : (opts.height ?? 520);
  const scale = preview ? CARD_SCALE : 1;
  const width = Math.floor(outerW / scale);
  const height = Math.floor(outerH / scale);

  const wrap = document.createElement('div');
  wrap.className = preview ? 'bls-wrap bls-card' : 'bls-wrap bls-full';
  const scene = document.createElement('div');
  scene.className = 'bls-scene';
  scene.style.width = `${outerW}px`;
  scene.style.height = `${outerH}px`;
  const inner = document.createElement('div');
  inner.className = 'bls-inner';
  inner.style.width = `${width}px`;
  inner.style.height = `${height}px`;
  if (scale !== 1) inner.style.transform = `scale(${scale})`;
  const root = document.createElement('div');
  root.className = 'bls-workspace';
  inner.append(root);
  scene.append(inner);
  const caption = document.createElement('div');
  caption.className = 'bls-caption';
  caption.style.display = 'none';
  wrap.append(scene);
  if (preview) scene.append(caption);
  else wrap.append(caption);

  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'bls-bar';
    wrap.append(bar);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'bls-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);

  let logEl: HTMLOListElement | null = null;
  let side: HTMLDivElement | null = null;

  // Blockly resizes its SVG on window resize only; a pane opening beside it, or the full view
  // changing width, needs Blockly.svgResize (the docs' "Resizable workspace").
  const workspaces = new Set<Blockly.WorkspaceSvg>();
  const resizer = new ResizeObserver(() => {
    for (const ws of workspaces) Blockly.svgResize(ws);
  });
  resizer.observe(root);

  // Created before any other onDispose, so owned things are freed after every other cleanup,
  // newest first, and only then does the stage's DOM go.
  const owned = createOwnership<Freeable>(life, free, () => wrap.remove());
  // Registered second, so the observer stops before the workspaces it resizes are freed.
  life.onDispose(() => resizer.disconnect());
  const signal = life.signal;

  function aside(w = 300): HTMLDivElement {
    if (!side) {
      side = document.createElement('div');
      side.className = 'bls-aside';
      side.style.width = `${w}px`;
      inner.append(side);
    }
    return side;
  }

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    options: { media: MEDIA, theme: THEME, sounds: !preview },
    width,
    height,
    preview,
    bar,
    own(thing) {
      owned.own(thing);
      if (!life.disposed && thing instanceof Blockly.WorkspaceSvg) workspaces.add(thing);
      return thing;
    },
    drop(thing) {
      if (thing instanceof Blockly.WorkspaceSvg) workspaces.delete(thing);
      owned.release(thing);
    },
    demo(ms, fn) {
      const stop = life.every(ms, fn);
      if (!preview) {
        for (const type of ['pointerdown', 'keydown'] as const) wrap.addEventListener(type, stop, { once: true, signal });
      }
      return stop;
    },
    say(text) {
      caption.textContent = text;
      caption.style.display = text ? 'block' : 'none';
    },
    log(text) {
      if (preview) return;
      if (!logEl) {
        logEl = document.createElement('ol');
        logEl.className = 'bls-log';
        (bar ?? caption).after(logEl);
      }
      const li = document.createElement('li');
      li.textContent = text;
      logEl.prepend(li);
      while (logEl.children.length > 8) logEl.lastElementChild?.remove();
    },
    aside,
    code(title, w) {
      const box = document.createElement('section');
      box.className = 'bls-code';
      const head = document.createElement('h4');
      head.textContent = title;
      const pre = document.createElement('pre');
      box.append(head, pre);
      aside(w).append(box);
      return pre;
    },
  };
}
