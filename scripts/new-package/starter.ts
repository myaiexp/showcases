// Starter shared/stage.ts and shared/traps.md text for a new package's gallery

/** A shared/stage.ts built on the shared stage modules in src/, for the builder to extend. */
export function starterStage(npm: string): string {
  return `// Shared ${npm} stage: scene box, caption, control bar, lifecycle and cleanup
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
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** One line under the scene in the full view, saying what to click or press. */
  hint?: string;
}

/** Controls return null in a card, which has no control bar. */
export interface Stage extends Lifecycle, BoundControls {
  /** The scene box the library draws into. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card. */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Frees \`thing\` on cleanup (after every onDispose callback) and returns it. */
  own<T extends { destroy(): void }>(thing: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: '${npm}', parent: ctx.signal });
  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 440 });
  const { box, bar, say } = createChrome(el, root, { preview, caption: 'prose', hint: opts.hint });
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
  };
}
`;
}

export function starterTraps(npm: string): string {
  return `# ${npm} traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.
`;
}
