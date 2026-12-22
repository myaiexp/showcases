// Shared FullCalendar stage: calendar box, card scaling, controls, cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then writes its own
// `stage.own(new Calendar(stage.root, { ...stage.options, plugins: [...], … }))`, calls
// `render()`, and ends with `return stage.dispose`. The stage holds no FullCalendar code on
// purpose: the plugins, theme and options an example is about stay in its source.
// Read shared/traps.md first, and add every trap you find to it.
import type { CalendarOptions } from 'fullcalendar';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import './setup.ts';
import './stage.css';

export { STOPPED } from '@/stage/lifecycle.ts';

/** A card draws the calendar at full size and shrinks it by this factor to fit 280×200. */
const CARD_SCALE = 0.5;

export interface StageOptions {
  /** Full-view calendar height in CSS px (default 600). Cards are always 200 tall. */
  height?: number;
  /** Full-view width cap in CSS px (default 980). */
  width?: number;
  /** One line under the calendar in the full view, such as "Drag an event to another day". */
  hint?: string;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The calendar element: pass it to `new Calendar(stage.root, …)`. It fills the stage. */
  root: HTMLDivElement;
  /** Options every calendar spreads first: dark colour scheme, and the stage's height. */
  options: Pick<CalendarOptions, 'colorScheme' | 'height'>;
  /** Size of the calendar's box in CSS px, before a card's scaling. */
  width: number;
  height: number;
  preview: boolean;
  /** Control bar under the calendar, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  /** Destroys `thing` on cleanup (a Calendar, a Draggable) and returns it. Newest first. */
  own<T extends { destroy(): void }>(thing: T): T;
  /** Destroys an owned `thing` now (a calendar being rebuilt) and forgets it. */
  drop(thing: { destroy(): void }): void;
  /** Sets the plain-English line under the calendar (an overlay line in cards). */
  say(text: string): void;
  /** Adds a line to the event log under the calendar (full view only; keeps the last 8). */
  log(text: string): void;
  /**
   * A column beside the calendar for things the calendar works with, such as a list of
   * events to drag in. Created on first call; it scales with the calendar in a card.
   */
  aside(width?: number): HTMLDivElement;
  /**
   * Applies a palette stylesheet (imported with `?inline`) to this calendar only. The stock
   * palette files declare their colours on `:root`; the docs' "fork the palette" technique
   * swaps that selector, and this swaps it for one that matches this stage.
   */
  palette(css: string): void;
}

let palettes = 0;

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'fullcalendar', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 980);
  const outerW = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 980));
  const outerH = preview ? 200 : (opts.height ?? 600);
  const scale = preview ? CARD_SCALE : 1;
  const width = Math.floor(outerW / scale);
  const height = Math.floor(outerH / scale);

  const wrap = document.createElement('div');
  wrap.className = preview ? 'fcs-wrap fcs-card' : 'fcs-wrap fcs-full';
  const scene = document.createElement('div');
  scene.className = 'fcs-scene';
  scene.style.width = `${outerW}px`;
  scene.style.height = `${outerH}px`;
  const inner = document.createElement('div');
  inner.className = 'fcs-inner';
  inner.style.width = `${width}px`;
  inner.style.height = `${height}px`;
  if (scale !== 1) inner.style.transform = `scale(${scale})`;
  const root = document.createElement('div');
  root.className = 'fcs-calendar';
  inner.append(root);
  scene.append(inner);
  const caption = document.createElement('div');
  caption.className = 'fcs-caption';
  wrap.append(scene);
  if (preview) scene.append(caption);
  else wrap.append(caption);

  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.className = 'fcs-bar';
    wrap.append(bar);
  }
  let logEl: HTMLOListElement | null = null;
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'fcs-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  el.append(wrap);

  let paletteStyle: HTMLStyleElement | null = null;
  let side: HTMLDivElement | null = null;

  // Created before any other onDispose, so owned calendars are destroyed after every other cleanup,
  // newest first, and only then does the stage's DOM go.
  const owned = createOwnership<{ destroy(): void }>(
    life,
    (thing) => thing.destroy(),
    () => {
      paletteStyle?.remove();
      wrap.remove();
    },
  );

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    options: { colorScheme: 'dark', height: '100%' },
    width,
    height,
    preview,
    bar,
    own: owned.own,
    drop(thing) {
      owned.release(thing);
    },
    say(text) {
      caption.textContent = text;
      caption.style.display = text ? 'block' : 'none';
    },
    log(text) {
      if (preview) return;
      if (!logEl) {
        logEl = document.createElement('ol');
        logEl.className = 'fcs-log';
        (bar ?? caption).after(logEl);
      }
      const li = document.createElement('li');
      li.textContent = text;
      logEl.prepend(li);
      while (logEl.children.length > 8) logEl.lastElementChild?.remove();
    },
    aside(w = 180) {
      if (!side) {
        side = document.createElement('div');
        side.className = 'fcs-aside';
        side.style.width = `${w}px`;
        inner.prepend(side);
      }
      return side;
    },
    palette(css) {
      const id = `p${++palettes}`;
      const sel = `[data-fc-palette='${id}']`;
      paletteStyle ??= document.head.appendChild(document.createElement('style'));
      paletteStyle.textContent = css
        .replace(/:root\b/g, sel)
        .replace(/\[data-color-scheme=dark\]/g, `${sel}[data-color-scheme=dark], ${sel} [data-color-scheme=dark]`);
      root.dataset.fcPalette = id;
    },
  };
}
