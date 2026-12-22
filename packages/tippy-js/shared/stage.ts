// Shared Tippy.js stage: scene box, scripted pointer for cards, one cleanup
//
// Traps found while building the gallery (add to this list):
// - Every example mounts into one page, so a tippy() CSS selector string ('button',
//   '[data-tippy-content]') matches other examples' elements too. Pass elements or a
//   NodeList from `stage.root.querySelectorAll(...)` instead.
// - Pass `appendTo: stage.root` (or 'parent'). The default, document.body, puts the tip outside
//   the example's `[data-example]` scope, so the example's style.css themes never reach it,
//   and in a card the tip floats over the gallery instead of being clipped by the card.
// - Cards have no pointer. `stage.ghost` draws a pointer and sends the events Tippy listens
//   for (mouseenter, mouseleave, click, focus, blur, contextmenu) to the element itself.
//   It never sends mousedown or mousemove: Tippy listens for those on the whole document,
//   so they would close or move tips in every other card on the page.
// - The real mouse still moves over the gallery, and Tippy follows document mousemove for
//   `followCursor` and for interactive tips opened by hover. In a card, open interactive tips
//   with show() or a click, and stand in for followCursor with
//   `getReferenceClientRect: stage.ghost.clientRect` plus `popperInstance.update()` on
//   `ghost.track(...)`. Full views use the real props.
// - Touch input is page-wide (`tippy.currentInput.isTouch` flips on any touchstart), so
//   cards never fake touch: `touch: 'hold'` examples show the press as a picture.
// - `hideAll()` and `tippy.setDefaultProps()` act on every tippy on the page. Call hideAll
//   only from a full-view button; set defaults, create the instances, then restore the old
//   defaults in the same synchronous block. `setDefaultProps` mutates `tippy.defaultProps` in
//   place, so copy it (`{...tippy.defaultProps}`) before changing it.
// - The page font is monospace: tip text runs about 8px per character, and a card is about
//   284px wide, so card tips need short text (or a smaller `maxWidth`).
// - `hideWithInteractivity(event)` adds a document mousemove listener unless the event is
//   already outside the tip: in a card, move the ghost away before `ghost.leave()`.
// - `content(reference)` receives an `Element`: read data attributes with getAttribute.
//   Newlines in text content need `white-space: pre-line` on `.tippy-box`.
// - To shake an open tip, animate `translate` on the box, which composes with the transform
//   Popper writes on the root.
// - Singletons: `createSingleton` reads `overrides` once (recreate it to change them), ignores
//   the children's own `appendTo` (pass it to createSingleton), and skips `onShow` on moves
//   inside a visible group. In a card the tip glides only if the next ghost hover lands before
//   the hide delay ends: hop with a short `ms` (~200).
// - A plugin's own prop needs the docs' extended-props typing (`tippy as unknown as
//   Tippy<ExtendedProps>`), or tippy() rejects it. Focus plugins that check `relatedTarget`
//   (the docs' hideOnPopperBlur) need a FocusEvent built with one; `ghost.blur` sends none.
// - To aim `getReferenceClientRect` at a point on an SVG drawing, map it to the viewport with
//   `svg.getScreenCTM()`.
// - `delay` applies to trigger events only: `show()` and `hide()` ignore it, so a card that
//   demonstrates delay hovers with the ghost instead of calling show().
// - Destroy instances before their reference elements leave the page: `stage.own(...)`
//   destroys everything it holds, in reverse order, before the scene is removed.
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import type { MountContext } from '@/types.ts';
import { createGhost, type Ghost } from './ghost.ts';

export interface StageOptions {
  /** Height of the full view's scene in px. Cards are always 200px tall. */
  height?: number;
  /** One line under the scene in the full view, such as "Hover the buttons". */
  hint?: string;
}

export interface Destroyable {
  destroy(): void;
}

export interface Stage {
  /** The positioned scene box: append the example's UI here and pass it as `appendTo`. */
  root: HTMLElement;
  preview: boolean;
  /** Control bar under the scene, or null in a card. */
  bar: HTMLElement | null;
  /** The scripted pointer (created on first use). */
  readonly ghost: Ghost;
  /** Destroys `item` (an instance, an array of them, a singleton, a delegate) on dispose. */
  own<T extends Destroyable | readonly Destroyable[]>(item: T): T;
  /** Aborts when the stage is disposed. */
  readonly signal: AbortSignal;
  readonly disposed: boolean;
  /** Calls `fn` every `ms` until dispose. Returns a cancel. */
  every(ms: number, fn: () => void): () => void;
  /** Calls `fn` once after `ms`, unless disposed first. Returns a cancel. */
  after(ms: number, fn: () => void): () => void;
  /** Runs `script` over and over until dispose; `wait` throws once the stage is gone. */
  play(script: (wait: (ms: number) => Promise<void>) => Promise<void>): void;
  /** Resolves after `ms`; rejects (stopping a `play` script) when the stage is disposed. */
  wait(ms: number): Promise<void>;
  onDispose(fn: () => void): void;
  dispose(): void;
}

export { STOPPED } from '@/stage/lifecycle.ts';

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const { root } = createScene(el, { preview, height: opts.height ?? 320 });
  root.className = 'scene';
  // The examples' style.css pads and rounds `.scene`: padding adds to the height, and an inline
  // radius would override theirs.
  root.style.boxSizing = 'content-box';
  root.style.borderRadius = '';
  const { box, bar } = createChrome(el, root, { preview, hint: opts.hint, maxWidth: 640 });
  // The ghost's events bubble like real ones, but must stop here. A gallery card is an
  // <a>, and a click inside a link follows it even when propagation stops, so in a link
  // the ghost's click is also cancelled (a ghost click therefore never ticks a checkbox).
  const inLink = box.closest('a') !== null;
  for (const type of ['click', 'contextmenu', 'mouseover', 'mouseout', 'focusin', 'focusout', 'input']) {
    box.addEventListener(type, (e) => {
      if (e.isTrusted) return;
      e.stopPropagation();
      if (type === 'click' && inLink) e.preventDefault();
    });
  }

  let ghost: Ghost | null = null;
  const life = createLifecycle({ label: 'tippy-js', parent: ctx.signal });
  // Registered first, so it runs last: the example's cleanups, then the owned tips (newest
  // first, while their reference elements are still on the page), then the pointer and scene.
  const owned = createOwnership<Destroyable>(
    life,
    (item) => item.destroy(),
    () => {
      ghost?.remove();
      box.remove();
    },
  );

  const stage: Stage = {
    root,
    preview,
    bar,
    get ghost() {
      ghost ??= createGhost(root, life.wait, () => life.disposed);
      return ghost;
    },
    own(item) {
      if (Array.isArray(item)) for (const one of item as readonly Destroyable[]) owned.own(one);
      else owned.own(item as Destroyable);
      return item;
    },
    signal: life.signal,
    get disposed() {
      return life.disposed;
    },
    every: life.every,
    after: life.after,
    play(script) {
      life.play(async () => {
        while (!life.disposed) await script(life.wait);
      });
    },
    wait: life.wait,
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}
