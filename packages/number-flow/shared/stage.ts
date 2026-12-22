// Shared number-flow stage: scene box, caption, readout, control bar, lifecycle and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then builds its own markup in
// `stage.root`, creates its `<number-flow>` elements with document.createElement, sets their
// properties and calls `flow.update(...)` itself, and ends with `return stage.dispose`.
// The stage holds no number-flow code on purpose: what an example is about stays in its source.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 340). Cards are always 200. */
  height?: number;
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** Lay the scene's children out in a column (default) or a row. */
  direction?: 'row' | 'column';
  /** Gap between the scene's children in CSS px (default 12 in full view, 6 in cards). */
  gap?: number;
  /** One line under the scene in the full view, such as "Press Add to change the value". */
  hint?: string;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box: a centred flex container. Examples append their markup here. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Removes `el` from the page on cleanup and returns it. */
  own<T extends Element>(el: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'number-flow', parent: ctx.signal });

  const gap = opts.gap ?? (preview ? 6 : 12);

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 340 });
  root.style.cssText += `;padding:${preview ? '10px 10px 22px' : '20px'};
    display:flex;flex-direction:${opts.direction ?? 'column'};align-items:center;justify-content:center;
    gap:${gap}px;background:#11141b;color:#eef0f5`;
  if (!preview) root.style.borderRadius = '10px';
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    oneLine: true,
    panel: width,
    hint: opts.hint,
  });
  if (preview) caption!.style.textAlign = 'center';

  const { own } = createOwnership<Element>(
    life,
    (thing) => thing.remove(),
    () => box.remove(),
  );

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
    own,
    say,
    info,
  };
}
