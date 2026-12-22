// Shared A5 stage: scene box, caption, info panel, controls, lifecycle, cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then a map from shared/map.ts
// (`createMap(stage, {...})`) or its own DOM in `stage.root`, its A5 calls, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 440). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 720). */
  width?: number;
  /** One line under the scene in the full view, such as "Click the map to index a point". */
  hint?: string;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box (a map canvas, or the example's own DOM). */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends { destroy(): void }>(thing: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'a5-js', parent: ctx.signal });

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 720, height: opts.height ?? 440 });
  root.style.background = '#0b1220';
  const { box, bar, panel, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    panel: width,
    hint: opts.hint,
    maxWidth: 720,
  });
  // Examples append steps to the readout as they run, so the newest line must stay in view.
  if (panel) panel.style.maxHeight = 'none';

  const { own } = createOwnership<{ destroy(): void }>(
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
    own,
    say,
    info,
  };
}
