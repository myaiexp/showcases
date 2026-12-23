// Shared Shiki stage: scene box, caption, control bar, HTML output, lifecycle and cleanup
// Read shared/traps.md first, and add every trap you find to it.
import DOMPurify from 'dompurify';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import './shiki.css';

export { STOPPED } from '@/stage/lifecycle.ts';

/** Anything with a destroy() or a dispose(): highlighters, editors, renderers. */
export type Ownable = { destroy(): void } | { dispose(): void };

export interface StageOptions {
  /** Minimum height of the full view's scene in px (default 360). Cards are always 200px. */
  height?: number;
  /** A line above the scene in the full view, such as "Type in the editor". */
  hint?: string;
}

export interface Stage extends Lifecycle, BoundControls {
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
}

/** Parses Shiki's HTML into nodes, keeping its inline styles, classes and data attributes. */
export function htmlToFragment(html: string): DocumentFragment {
  const fragment = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true });
  if (!fragment) throw new Error('DOMPurify could not parse the highlighted HTML');
  return fragment;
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

  // Created before any other onDispose, so owned things go after every other cleanup.
  const owned = createOwnership<Ownable>(
    life,
    (thing) => ('dispose' in thing ? thing.dispose() : thing.destroy()),
    () => wrap.remove(),
  );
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
    ...boundControls(bar, life.signal),
    every: (ms, fn) => life.every(ms, (i) => {
      if (!tookOver) fn(i);
    }),
    root,
    bar,
    preview: ctx.preview,
    own: owned.own,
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
  };
}
