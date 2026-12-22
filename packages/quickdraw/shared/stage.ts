// Shared Quickdraw stage: board panes, caption, readout, controls and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own `createQuickdraw({ container:
// stage.pane(), ... })` wrapped in `stage.own(...)`, its Quickdraw calls, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import '@quickdrawjs/core/quickdraw.css';
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { createCell } from '@/stage/pane.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 460). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 820). */
  width?: number;
  /** Lay panes out side by side ('row', the default) or stacked ('column'). */
  direction?: 'row' | 'column';
  /** One line under the scene in the full view, such as "Draw on the left board". */
  hint?: string;
}

export interface PaneOptions {
  /** A small tag in the pane's top-left corner, such as "peer A". */
  label?: string;
  /** Flex weight against the other panes (default 1). */
  grow?: number;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box. Boards go in panes made with `pane()`; other DOM may go here directly. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** A new board container in the scene box: pass it to createQuickdraw as `container`. */
  pane(o?: PaneOptions): HTMLDivElement;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends { destroy(): void }>(thing: T): T;
  /** Takes `thing` off the cleanup list and returns it, so an example can destroy and rebuild a board. */
  forget<T extends { destroy(): void }>(thing: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: '@quickdrawjs/core', parent: ctx.signal });

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 820, height: opts.height ?? 460 });
  root.style.display = 'flex';
  root.style.flexDirection = opts.direction ?? 'row';
  root.style.gap = `${preview ? 3 : 8}px`;
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    panel: width,
    hint: opts.hint,
    maxWidth: 820,
  });
  const owned = createOwnership<{ destroy(): void }>(
    life,
    (thing) => thing.destroy(),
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
    pane(o = {}) {
      // The board fills its container (quickdraw.css .qd-root is 100% × 100%), so the cell
      // is the sized flex child and the board's container sits inside it.
      const cell = createCell(root, { flat: preview, before: caption, label: o.label, grow: o.grow });
      const board = document.createElement('div');
      board.style.cssText = 'position:absolute;inset:0';
      cell.prepend(board);
      return board;
    },
    own: owned.own,
    forget(thing) {
      owned.forget(thing);
      return thing;
    },
    say,
    info,
  };
}
