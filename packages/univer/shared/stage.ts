// Shared Univer stage: sized editor panes, caption, readout, controls and cleanup
//
// Every example is `export default univerExample(import.meta.url, async (stage) => {…})`
// (shared/example.ts) and writes its own
// `const { univerAPI } = stage.own(createUniver({ …, presets: [UniverSheetsCorePreset({ container: stage.pane(), … })] }))`.
// Read shared/traps.md first, and add every trap you find to it.
import type { FUniver } from '@univerjs/presets';
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { createCell, paneTag } from '@/stage/pane.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import './setup.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 460). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 900). */
  width?: number;
  /** Lay panes out side by side ('row', the default) or stacked ('column'). */
  direction?: 'row' | 'column';
  /** One line under the scene in the full view, such as "Type a number into B2". */
  hint?: string;
}

export interface PaneOptions {
  /** A small tag in the pane's top-right corner, such as "Docs". */
  label?: string;
  /** Flex weight against the other panes (default 1). */
  grow?: number;
}

/**
 * What the stage can free: what `createUniver` returns (its `univer` is disposed), anything
 * with `dispose()` (a Univer instance, a Facade disposable), or an element it should remove.
 */
export type Ownable = { univer: { dispose(): void } } | { dispose(): unknown } | Element;

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box. Editors go in panes made with `pane()`. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** A new sized container in the scene for one Univer editor (`container: stage.pane()`). */
  pane(o?: PaneOptions): HTMLDivElement;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /**
   * Resolves once Univer reaches the Rendered lifecycle stage (at once if it already has).
   * Calls that need the rendered UI (header sizes, scrolling, popups, selections) go after it.
   * Never resolves when the stage is disposed first.
   */
  rendered(univerAPI: FUniver): Promise<void>;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

function free(thing: Ownable): void {
  if (thing instanceof Element) thing.remove();
  else if ('univer' in thing) thing.univer.dispose();
  else thing.dispose();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'univer', parent: ctx.signal });

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 900, height: opts.height ?? 460 });
  root.style.display = 'flex';
  root.style.flexDirection = opts.direction ?? 'row';
  root.style.gap = `${preview ? 2 : 8}px`;
  root.style.background = '#14161b';
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    panel: width,
    hint: opts.hint,
    maxWidth: 900,
  });

  const { own } = createOwnership<Ownable>(life, free, () => box.remove());

  function pane(o: PaneOptions = {}): HTMLDivElement {
    // Univer fills its container, so the container needs a definite size: a flex cell.
    const cell = createCell(root, { flat: preview, before: caption, grow: o.grow });
    cell.style.display = 'flex';
    const inner = document.createElement('div');
    inner.style.cssText = 'position:relative;flex:1 1 auto;min-width:0;min-height:0;height:100%';
    cell.append(inner);
    if (o.label) {
      // Top-right, clear of the editor's own controls on the left.
      const tag = paneTag(o.label, preview);
      tag.style.left = 'auto';
      tag.style.right = '6px';
      cell.append(tag);
    }
    return inner;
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
    rendered(univerAPI) {
      const { Rendered } = univerAPI.Enum.LifecycleStages;
      if (univerAPI.getCurrentLifecycleStage() >= Rendered) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const sub = univerAPI.addEvent(univerAPI.Event.LifeCycleChanged, ({ stage: now }) => {
          if (now < Rendered) return;
          sub.dispose();
          if (!life.disposed) resolve();
        });
        life.onDispose(() => sub.dispose());
      });
    },
    say,
    info,
  };
}
