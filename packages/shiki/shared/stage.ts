// Shared Shiki stage: scene box, caption, control bar, HTML output, lifecycle and cleanup
// Read shared/traps.md first, and add every trap you find to it.
import DOMPurify from 'dompurify';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import './shiki.css';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

/** Anything with a destroy() or a dispose(): highlighters, editors, renderers. */
export type Ownable = { destroy(): void } | { dispose(): void };

export interface StageOptions {
  /** Minimum height of the full view's scene in px (default 360). Cards are always 200px. */
  height?: number;
  /** A line above the scene in the full view, such as "Type in the editor". */
  hint?: string;
}

export interface Stage extends Lifecycle {
  // `every` is the lifecycle's, except that it stops calling back once the reader has used a
  // control in the bar (see createStage).
  /** The scene box: examples append their panes here. */
  root: HTMLDivElement;
  /** Control bar above the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /** Sets the plain-English line under the scene. */
  say(text: string): void;
  /** A new div in the scene (or in `parent`) with class `sh-pane` plus `cls`. */
  pane(cls?: string, parent?: HTMLElement): HTMLDivElement;
  /**
   * Replaces `target`'s children with the HTML Shiki returned. Shiki escapes the code it
   * highlights; this still parses through DOMPurify, so no string reaches innerHTML.
   */
  show(target: HTMLElement, html: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

/** Parses Shiki's HTML into nodes, keeping its inline styles, classes and data attributes. */
export function htmlToFragment(html: string): DocumentFragment {
  return DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true });
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const life = createLifecycle({ label: 'shiki', parent: ctx.signal });
  const wrap = document.createElement('div');
  wrap.className = ctx.preview ? 'sh-wrap sh-card' : 'sh-wrap sh-full';
  const bar = ctx.preview ? null : document.createElement('div');
  if (bar) bar.className = 'sh-bar';
  const root = document.createElement('div');
  root.className = 'sh-scene';
  if (!ctx.preview) root.style.minHeight = `${opts.height ?? 360}px`;
  const caption = document.createElement('div');
  caption.className = 'sh-caption';
  if (!ctx.preview && opts.hint) {
    const hint = document.createElement('div');
    hint.className = 'sh-hint';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  wrap.append(...(bar ? [bar] : []), root, caption);
  el.append(wrap);

  // Registered first, so it runs last: owned things go after every other cleanup.
  const owned: Ownable[] = [];
  const free = (thing: Ownable) => ('dispose' in thing ? thing.dispose() : thing.destroy());
  life.onDispose(() => {
    for (const thing of owned.reverse()) free(thing);
    wrap.remove();
  });
  const signal = life.signal;

  // Full views auto-cycle through samples with `every`. Once the reader uses a control the
  // cycle would fight their choice (and leave the control showing a stale value), so any
  // input, change or click in the bar stops every `every` callback for good.
  let tookOver = false;
  if (bar) {
    for (const type of ['input', 'change', 'click']) {
      bar.addEventListener(type, () => (tookOver = true), { signal });
    }
  }

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    every: (ms, fn) => life.every(ms, (i) => {
      if (!tookOver) fn(i);
    }),
    root,
    bar,
    preview: ctx.preview,
    own(thing) {
      if (life.disposed) free(thing);
      else owned.push(thing);
      return thing;
    },
    say(text) {
      caption.textContent = text;
    },
    pane(cls, parent) {
      const div = document.createElement('div');
      div.className = cls ? `sh-pane ${cls}` : 'sh-pane';
      (parent ?? root).append(div);
      return div;
    },
    show(target, html) {
      target.replaceChildren(htmlToFragment(html));
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
