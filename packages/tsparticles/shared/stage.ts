// Shared tsParticles stage: a sized scene, caption, control bar, ghost pointer, cleanup
//
// Every example: `const stage = await createStage(el, ctx)`, then
// `stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ... } }))`,
// and returns `stage.dispose`. createStage waits for the page-wide plugin registration
// (shared/engine.ts). Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import { particlesReady } from './engine.ts';
import { createGhost, type Ghost } from './ghost.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

/** The scene's own background, under the canvas (a `background` option paints over it). */
export const INK = '#0b0e14';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 420). */
  height?: number;
  /** Full-view width cap in CSS px (default 760). */
  width?: number;
  /** One line under the scene in the full view, such as "Click to add particles". */
  hint?: string;
}

export interface Stage extends Lifecycle, Omit<BoundControls, 'button'> {
  /** The element handed to `tsParticles.load({ element })`; tsParticles puts its canvas inside. */
  root: HTMLDivElement;
  /** Control bar under the scene, or null in a card. */
  bar: HTMLDivElement | null;
  /** The outer column (scene, caption, hint, bar): append extra full-view panels here. */
  box: HTMLDivElement;
  preview: boolean;
  width: number;
  height: number;
  /** Destroys `thing` on cleanup (at once if already disposed). Throws on undefined. */
  own<T extends { destroy(): void }>(thing: T | undefined): T;
  /** Sets the caption line under the scene (small, inside the card). */
  say(text: string): void;
  /** A stand-in pointer for cards (hover and click modes). */
  ghost: Ghost;
  /** Cards: runs `fn` soon and then every `ms`. Full view: once, after a short delay. */
  demo(ms: number, fn: () => void): void;
  button(label: string, onClick: () => void): HTMLButtonElement | null;
}

export async function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Promise<Stage> {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'tsparticles', parent: ctx.signal });

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 420 });
  root.style.background = INK;
  const { box, bar, say } = createChrome(el, root, { preview, caption: 'readout', oneLine: true, hint: opts.hint });
  const { own } = createOwnership<{ destroy(): void }>(
    life,
    (thing) => thing.destroy(),
    () => box.remove(),
  );
  const bound = boundControls(bar, life.signal);

  const stage: Stage = {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...bound,
    root,
    bar,
    box,
    preview,
    width,
    height,
    own(thing) {
      if (!thing) throw new Error('tsparticles: nothing to own (load() resolved undefined)');
      return own(thing);
    },
    say,
    ghost: createGhost(root, life.frame),
    demo(ms, fn) {
      if (preview) {
        life.after(300, fn);
        life.every(ms, fn);
      } else {
        life.after(500, fn);
      }
    },
    button: (label, onClick) => bound.button(label, { onClick }),
  };

  await particlesReady();
  return stage;
}
