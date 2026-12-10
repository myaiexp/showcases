// Shared Phaser stage: scene box, base game config, caption, controls, ghost and cleanup
// Read shared/traps.md first, and add every trap you find to it.
import * as Phaser from 'phaser';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import { createGhost, type Ghost } from './ghost.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Height of the scene box in the full view, px (default 520). Cards are always 200. */
  height?: number;
  /** A line under the caption in the full view, saying what to click or press. */
  hint?: string;
}

export interface Stage extends Lifecycle {
  /** The scene box the game's canvas goes into (the config's `parent`). */
  root: HTMLDivElement;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /**
   * Spread first into every `new Phaser.Game({ ...stage.config, … })`: WebGL, parent, FIT
   * scaling at 800×600, no audio, keyboard listened for on the scene box, no banner.
   */
  config: Phaser.Types.Core.GameConfig & { scale: Phaser.Types.Core.ScaleConfig };
  /**
   * Frees `thing` on cleanup (after every onDispose callback) and returns it. A Phaser.Game is
   * destroyed at once, canvas and all, and its WebGL context is released.
   */
  own<T extends { destroy(...args: never[]): void }>(thing: T): T;
  /** Sets the plain-English line under the scene. */
  say(text: string): void;
  /** Scripted pointer for cards: sends real mouse events to the game's canvas. */
  ghost(game: Phaser.Game): Ghost;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
}

/** The page's background, also every game's default backgroundColor. */
export const INK = '#0f131a';

/**
 * Destroys a game now rather than on its next step (Game.destroy only flags it), then loses
 * its WebGL context: Phaser never does, and browsers cap live contexts at about 16.
 */
function destroyGame(game: Phaser.Game): void {
  const renderer = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer | null;
  const gl = renderer && 'gl' in renderer ? renderer.gl : null;
  const lose = (): void => {
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  };
  game.destroy(true);
  if (game.isRunning) {
    // runDestroy is what the next step would call; it also stops the loop's rAF.
    (game as unknown as { runDestroy(): void }).runDestroy();
    lose();
  } else {
    // Still booting (default textures decode async): the first step after boot destroys it.
    game.events.once(Phaser.Core.Events.DESTROY, () => setTimeout(lose, 0));
  }
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'phaser', parent: ctx.signal });

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);
  const root = document.createElement('div');
  // Focusable, so the keyboard target only hears keys while the reader has clicked the game.
  root.tabIndex = preview ? -1 : 0;
  root.style.cssText = `position:relative;width:100%;height:${preview ? 200 : (opts.height ?? 520)}px;flex:none;
    overflow:hidden;outline:none;border-radius:${preview ? 0 : 8}px;background:${INK}`;
  box.append(root);
  if (!preview) {
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: life.signal });
  }

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#e6e9ef;pointer-events:none;text-shadow:0 1px 2px #000,0 0 6px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:3'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;max-width:780px;min-height:1.4em;white-space:pre-wrap';
  if (preview) root.append(caption);
  else box.append(caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:780px';
    hint.textContent = opts.hint;
    box.append(hint);
  }
  let bar: HTMLDivElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:800px';
    box.append(bar);
  }

  const config: Stage['config'] = {
    // WebGL is pinned: Phaser 4's filters, lights and shaders need it, and AUTO would quietly
    // fall back to Canvas where WebGL is refused.
    type: Phaser.WEBGL,
    parent: root,
    width: 800,
    height: 600,
    backgroundColor: INK,
    banner: false,
    autoFocus: false,
    disableContextMenu: true,
    audio: { noAudio: true },
    // The default target is window, where captured keys (arrows, space) would stop the page scrolling.
    input: { keyboard: { target: root } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { failIfMajorPerformanceCaveat: false },
  };

  // Registered first, so it runs last: owned things go after every other cleanup.
  const owned: { destroy(): void }[] = [];
  const free = (thing: { destroy(): void }): void => {
    if (thing instanceof Phaser.Game) destroyGame(thing);
    else thing.destroy();
  };
  life.onDispose(() => {
    for (const thing of owned.reverse()) {
      try {
        free(thing);
      } catch (err) {
        console.error('phaser: cleanup failed', err);
      }
    }
    box.remove();
  });

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    bar,
    preview,
    config,
    own(thing) {
      const t = thing as unknown as { destroy(): void };
      if (life.disposed) free(t);
      else owned.push(t);
      return thing;
    },
    say(text) {
      caption.textContent = text;
    },
    ghost: (game) => createGhost(root, game, life),
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal: life.signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal: life.signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal: life.signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal: life.signal }) : null),
  };
}
