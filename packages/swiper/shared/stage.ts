// Shared Swiper stage: sized scene box, caption, readout, control bar, lifecycle and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, builds its own `.swiper` markup with
// `h()` (shared/dom.ts) into `stage.root`, writes its own `new Swiper(...)` call wrapped in
// `stage.own(...)`, and ends with `return stage.dispose`. The stage holds no Swiper code on
// purpose: the options and modules an example is about stay in its source.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

/** Anything with a destroy(): a Swiper (destroyed with cleanStyles), or an owned element. */
interface Destroyable {
  destroy(deleteInstance?: boolean, cleanStyles?: boolean): unknown;
}

export interface StageOptions {
  /** Full-view scene height in CSS px (default 380). Cards are always 200. */
  height?: number;
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** One line under the scene in the full view, such as "Drag the slides". */
  hint?: string;
  /** Scene padding in CSS px (default 0: the slider fills the scene). */
  padding?: number;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box (class `sw-card` or `sw-full`), sized width × height. Examples append their markup here. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Destroys `thing` on cleanup (a Swiper with `destroy(true, true)`) and returns it. */
  own<T extends Destroyable>(thing: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'swiper', parent: ctx.signal });

  const pad = preview ? Math.min(opts.padding ?? 0, 8) : (opts.padding ?? 0);

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 380 });
  // `.sw-card` lets an example's style.css lift pagination clear of the card's caption line.
  root.className = preview ? 'sw-card' : 'sw-full';
  root.style.cssText += `;padding:${pad}px;background:#0f1218;color:#eef0f5;--swiper-theme-color:#7aa2ff`;
  if (!preview) root.style.borderRadius = '10px';
  // In a card the caption overlays the scene, so it sits on the card box, not in the scene.
  const cardBox = preview ? document.createElement('div') : null;
  if (cardBox) {
    cardBox.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none`;
    cardBox.append(root);
  }
  const { box, bar, caption, say, info } = createChrome(el, cardBox ?? root, {
    preview,
    caption: 'prose',
    oneLine: true,
    panel: width,
    hint: opts.hint,
  });
  if (preview) caption!.style.textAlign = 'center';

  // Swipers are destroyed newest first: a thumbs or controller pair frees its follower before its leader.
  const { own } = createOwnership<Destroyable>(
    life,
    (thing) => thing.destroy(true, true),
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
