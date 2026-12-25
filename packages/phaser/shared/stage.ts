// Shared Phaser stage: scene box, base game config, caption, controls, ghost and cleanup
// Read shared/traps.md first, and add every trap you find to it.
import * as Phaser from 'phaser';
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createFillFrame, type FillFrame } from '@/stage/fill.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import { createGhost, type Ghost } from './ghost.ts';
import { fixParentCheck } from './parent-check.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Height of the scene box in the full view, px (default 520). Cards are always 200. */
  height?: number;
  /** A line under the caption in the full view, saying what to click or press. */
  hint?: string;
  /**
   * Showcases: the scene box fills the whole mount element and follows its resizes, the game
   * renders at `res` device pixels per CSS pixel (scale NONE, zoom 1/res), and there is no
   * caption, hint or control bar (the game draws its own HUD). `height` and `hint` are ignored.
   */
  fill?: boolean;
  /**
   * Sound in the full view only: a card's game gets Phaser's silent sound manager, so the card
   * stays live and `meta.audio` stays unset. Phaser holds sound back until the reader's first click.
   */
  sound?: boolean;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box the game's canvas goes into (the config's `parent`). */
  root: HTMLDivElement;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Canvas pixels per CSS pixel: 1 in a card, min(devicePixelRatio, 2) in a fill full view, else 1. */
  res: number;
  /** The scene box's size in CSS pixels; in fill mode it follows resizes. */
  readonly width: number;
  readonly height: number;
  /**
   * Spread first into every `new Phaser.Game({ ...stage.config, … })`: WebGL, parent, FIT
   * scaling at 800×600, no audio, keyboard listened for on the scene box, no banner.
   */
  // Omit first: intersecting GameConfig's `input: boolean | InputConfig` would leave `true & InputConfig`,
  // which cannot be spread.
  config: Omit<Phaser.Types.Core.GameConfig, 'scale' | 'input'> & {
    scale: Phaser.Types.Core.ScaleConfig;
    input: Phaser.Types.Core.InputConfig;
  };
  /**
   * Frees `thing` on cleanup (after every onDispose callback) and returns it. A Phaser.Game is
   * destroyed at once, canvas and all, and its WebGL context is released. A game also gets
   * `fixParentCheck`, so scrolling the page never emits a same-size scale RESIZE.
   */
  own<T extends { destroy(...args: never[]): void }>(thing: T): T;
  /** Sets the plain-English line under the scene. */
  say(text: string): void;
  /** Scripted pointer for cards: sends real mouse events to the game's canvas. */
  ghost(game: Phaser.Game): Ghost;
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

/** What a mode puts on the page. The rest of the stage reads this instead of asking which mode it is. */
interface Layout extends Pick<Stage, 'root' | 'bar' | 'res' | 'say'> {
  /** The box's live size, or null when the box keeps the size it was made with. */
  fill: FillFrame | null;
  /** Takes the layout off the page. */
  remove(): void;
}

/** Showcases: the scene box alone, filling `el`. The game draws its own HUD, so there is nothing to say into. */
function buildFillLayout(el: HTMLElement, preview: boolean): Layout {
  const root = document.createElement('div');
  // A card takes no input, so only the full view stops touch from scrolling the page.
  if (!preview) root.style.touchAction = 'none';
  el.append(root);
  const fill = createFillFrame(el, root);
  return {
    root,
    bar: null,
    res: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    fill,
    say() {},
    remove() {
      fill.release();
      root.remove();
    },
  };
}

/** Reference examples: a scene box of fixed height with a caption and, in the full view, a hint and control bar. */
function buildFramedLayout(el: HTMLElement, preview: boolean, opts: StageOptions): Layout {
  const { root } = createScene(el, { preview, height: opts.height ?? 520 });
  const { box, bar, say } = createChrome(el, root, {
    preview,
    caption: 'readout',
    oneLine: true,
    hint: opts.hint,
    maxWidth: 800,
  });
  return { root, bar, res: 1, fill: null, say, remove: () => box.remove() };
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'phaser', parent: ctx.signal });
  const layout = opts.fill ? buildFillLayout(el, preview) : buildFramedLayout(el, preview, opts);
  const { root, bar, res, fill } = layout;

  root.style.overflow = 'hidden';
  root.style.outline = 'none';
  root.style.background = INK;
  // Focusable, so the keyboard target only hears keys while the reader has clicked the game.
  root.tabIndex = preview ? -1 : 0;
  if (!preview) {
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: life.signal });
  }

  const gameSize = (w: number, h: number): [number, number] => [Math.round(w * res), Math.round(h * res)];
  const [gw, gh] = fill ? gameSize(fill.width, fill.height) : [800, 600];
  const config: Stage['config'] = {
    // WebGL is pinned: Phaser 4's filters, lights and shaders need it, and AUTO would quietly
    // fall back to Canvas where WebGL is refused.
    type: Phaser.WEBGL,
    parent: root,
    width: gw,
    height: gh,
    backgroundColor: INK,
    banner: false,
    autoFocus: false,
    disableContextMenu: true,
    audio: opts.sound && !preview ? {} : { noAudio: true },
    // The default target is window, where captured keys (arrows, space) would stop the page scrolling.
    input: { keyboard: { target: root } },
    // Fill mode: the game is the box's size in device pixels, shown at 1/res so its CSS size is
    // the box. Phaser has no resolution setting, and NONE is the mode that honours a zoom below 1.
    scale: fill
      ? { mode: Phaser.Scale.NONE, width: gw, height: gh, zoom: 1 / res }
      : { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { failIfMajorPerformanceCaveat: false },
  };

  const { own } = createOwnership<{ destroy(): void }>(
    life,
    (thing) => {
      if (thing instanceof Phaser.Game) destroyGame(thing);
      else thing.destroy();
    },
    () => layout.remove(),
  );
  // Fill mode resizes every owned game with the box; Scale RESIZE events reach the scenes.
  const games: Phaser.Game[] = [];
  const fit = (game: Phaser.Game): void => {
    if (!fill || !game.isBooted) return;
    const [w, h] = gameSize(fill.width, fill.height);
    if (game.scale.width !== w || game.scale.height !== h) game.scale.resize(w, h);
  };
  const adopt = (game: Phaser.Game): void => {
    games.push(game);
    const block = (): void => {
      // An inline canvas leaves a descender gap under it.
      if (game.canvas) game.canvas.style.display = 'block';
      fit(game);
    };
    if (game.isBooted) block();
    else game.events.once(Phaser.Core.Events.READY, block);
  };
  fill?.observe(() => {
    for (const game of games) fit(game);
  });

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    bar,
    preview,
    res,
    get width() {
      return fill ? fill.width : root.clientWidth;
    },
    get height() {
      return fill ? fill.height : root.clientHeight;
    },
    config,
    own(thing) {
      own(thing as unknown as { destroy(): void });
      if (!life.disposed && thing instanceof Phaser.Game) {
        fixParentCheck(thing.scale);
        if (fill) adopt(thing);
      }
      return thing;
    },
    say: layout.say,
    ghost: (game) => createGhost(root, game, life),
  };
}
