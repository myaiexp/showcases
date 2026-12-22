// Shared Tegaki stage: sized writing panes, caption, readout, controls and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const engine = stage.own(new TegakiEngine(stage.pane(), { text, font, time, ... }))`,
// its font size on the pane, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { createCell } from '@/stage/pane.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import './setup.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 400). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** Lay panes out side by side ('row', the default) or stacked ('column'). */
  direction?: 'row' | 'column';
  /** One line under the scene in the full view, such as "Drag the slider to scrub". */
  hint?: string;
}

export interface PaneOptions {
  /** A small tag in the pane's top-left corner, such as "pressure 0". */
  label?: string;
  /** Flex weight against the other panes (default 1). */
  grow?: number;
  /** Light paper with dark ink instead of the dark slate with light ink. */
  paper?: boolean;
  /** Where the writing sits vertically in the pane (default 'center'). */
  align?: 'start' | 'center' | 'end';
}

/** Anything the stage can free: an engine (`destroy`) or an element it should remove. */
export type Ownable = { destroy(): unknown } | Element;

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box. Engines go in panes made with `pane()`. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /**
   * A new writing pane in the scene: a full-width block with the pane's ink colour. Pass it to
   * `new TegakiEngine(...)` and set its `style.fontSize`. The pane's padding keeps ink off the edges.
   */
  pane(o?: PaneOptions): HTMLDivElement;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

/** Pane palettes: the ink colour is the pane's CSS `color`, which Tegaki reads. */
export const SLATE = { bg: '#161a22', ink: '#f2ead7' } as const;
export const PAPER = { bg: '#f5efe1', ink: '#1f2a44' } as const;

function free(thing: Ownable): void {
  if (thing instanceof Element) thing.remove();
  else thing.destroy();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'tegaki', parent: ctx.signal });

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 400 });
  root.style.display = 'flex';
  root.style.flexDirection = opts.direction ?? 'row';
  root.style.gap = `${preview ? 3 : 8}px`;
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    panel: width,
    hint: opts.hint,
  });

  const { own } = createOwnership<Ownable>(life, free, () => box.remove());

  function pane(o: PaneOptions = {}): HTMLDivElement {
    const palette = o.paper ? PAPER : SLATE;
    // The cell is the sized flex child and scrolls nothing: long text is the example's to fit.
    const justify = o.align === 'start' ? 'flex-start' : o.align === 'end' ? 'flex-end' : 'center';
    const cell = createCell(root, { flat: preview, before: caption, label: o.label, grow: o.grow });
    cell.style.display = 'flex';
    cell.style.flexDirection = 'column';
    cell.style.justifyContent = justify;
    cell.style.background = palette.bg;
    // Tegaki reads font-size, line-height, colour and letter-spacing from its container.
    const box = document.createElement('div');
    box.style.cssText = `box-sizing:border-box;width:100%;padding:${preview ? '4px 10px' : '10px 22px'};
      color:${palette.ink};line-height:normal;font-size:${preview ? 34 : 64}px`;
    cell.append(box);
    return box;
  }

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
  };
}
