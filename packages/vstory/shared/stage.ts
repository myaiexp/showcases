// VStory stage: a story container, looping playback, side panel and cleanup
//
// Traps found while building against @visactor/vstory 0.0.26 are in ./traps.md (add to it).
// The ones every example meets:
// - Story sizes its canvas from `width`/`height` (the design size) and, with
//   `scaleX: 'auto', scaleY: 'auto'`, scales the whole layer to fit its container. Write every
//   story at a fixed design size with both set to 'auto', so a 260×200 card and a wide full view
//   show the same composition. The container must already have its size: `stage.dom` does.
// - A story played a second time is not the story played the first time: story.reset() leaves
//   characters as the last run left them (a caption shows before its appear, a bar keeps its
//   height). `stage.play()` therefore loops by building a new Story and Player from a copy of
//   the DSL each time, so every run is a first run. Code that needs the live pair after the
//   first loop reads `stage.current()`.
// - `story.release()` releases its player and canvas; the stage releases owned stories on
//   cleanup.
import { Player, Story, registerAll, VUtils, type IPlayer, type IStory, type IStoryDSL } from '@visactor/vstory';
import { h } from '@/ui/dom.ts';
import type { MountContext } from '@/types.ts';
import { wireTransport, type Live } from './transport.ts';
import './stage.css';

export interface StageOptions {
  /** Full-view story height in px (default 450). Cards are always 200px tall. */
  height?: number;
  /** Full view: a side panel for controls (default false; hidden while empty). */
  panel?: boolean;
  /** Full view: play/pause, restart and a time scrubber under the story (default true). */
  transport?: boolean;
  /** One line under the story in the full view. */
  hint?: string;
}

interface Releasable {
  release(): void;
}

export interface Stage {
  preview: boolean;
  signal: AbortSignal;
  /** The container to pass as `new Story(dsl, { dom: stage.dom, ... })`. */
  dom: HTMLDivElement;
  /** Full-view controls column, or null in a card (or when `panel` is off). */
  panel: HTMLElement | null;
  root: HTMLDivElement;
  /**
   * Call right after `new Story(...)`: released on cleanup. Pass the player as the second
   * argument to make this the stage's current story (transport bar, `play`, `current`).
   */
  own<T extends Releasable>(thing: T, player?: IPlayer): T;
  /** Releases an owned story now, for examples that rebuild one themselves. */
  release(thing: Releasable): void;
  /**
   * Plays the current story once; on the player's 'end' event keeps advancing it with tickTo()
   * for `hold` ms (so animations still running at totalTime finish), then plays a fresh copy.
   * player.play(1) would restart the moment the last action ends, on reset characters.
   */
  play(player: IPlayer, hold?: number): void;
  /** The story and player playing now (a new pair after every loop). */
  current(): { story: IStory; player: IPlayer } | null;
  every(ms: number, fn: () => void): void;
  after(ms: number, fn: () => void): void;
  onDispose(fn: () => void): void;
  dispose(): void;
}

let registered = false;
/** `registerAll()` registers characters, actions and graphics page-wide; once is enough. */
function ensureRegistered(): void {
  if (registered) return;
  registerAll();
  registered = true;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  ensureRegistered();
  const { preview, signal } = ctx;
  const root = h('div', { class: `vs-stage ${preview ? 'vs-card' : 'vs-full'}` });
  const main = h('div', { class: 'vs-main' });
  const dom = h('div', { class: 'vs-story' });
  main.append(dom);
  root.append(main);
  if (!preview) dom.style.height = `${opts.height ?? 450}px`;

  const bar = !preview && opts.transport !== false ? h('div', { class: 'vs-transport' }) : null;
  if (bar) main.append(bar);
  if (!preview && opts.hint) main.append(h('div', { class: 'vs-hint' }, opts.hint));

  let panel: HTMLElement | null = null;
  if (!preview && opts.panel) {
    panel = h('div', { class: 'vs-panel' });
    root.append(panel);
  }
  el.append(root);

  const owned = new Set<Releasable>();
  const timers: number[] = [];
  const disposers: (() => void)[] = [];
  let disposed = false;
  let live: Live | null = null;
  let hold = 2500;
  let raf = 0;

  const setLive = (story: IStory, player: IPlayer, dsl: IStoryDSL | null): void => {
    live = { story, player, dsl };
    // For checks from a browser console: document.querySelector('.vs-stage').__vs
    Object.assign(root, { __vs: live });
  };

  /** On 'end', keep ticking through the hold, then start a fresh copy. */
  const loopOnEnd = (player: IPlayer): void => {
    player.on('end', () => {
      const endAt = player.currentTime;
      const start = performance.now();
      const step = (): void => {
        if (disposed || live?.player !== player || player.state !== 'ended') return;
        const held = performance.now() - start;
        if (held >= hold) {
          restart();
          return;
        }
        player.tickTo(endAt + held);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
  };

  /** Releases the current story and plays a new one built from a copy of its first DSL. */
  const restart = (): void => {
    if (!live) return;
    const { story, dsl } = live;
    if (!dsl) {
      live.player.play(0);
      return;
    }
    const option = story.option;
    owned.delete(story);
    story.release();
    dom.replaceChildren();
    const next = new Story(VUtils.cloneDeep(dsl), option);
    const player = new Player(next);
    owned.add(next);
    next.init(player);
    setLive(next, player, dsl);
    loopOnEnd(player);
    player.play(0);
  };

  const stage: Stage = {
    preview,
    signal,
    dom,
    panel,
    root,
    own(thing, player) {
      owned.add(thing);
      if (player) setLive(thing as unknown as IStory, player, null);
      return thing;
    },
    release(thing) {
      if (!owned.delete(thing)) return;
      if (live?.story === (thing as unknown)) live = null;
      thing.release();
    },
    play(player, holdMs = 2500) {
      hold = holdMs;
      if (!live || live.player !== player) return;
      // The DSL as built, copied before the first run writes into its configs.
      live.dsl = VUtils.cloneDeep(live.story.toDSL());
      loopOnEnd(player);
      player.play(0);
    },
    current: () => (live ? { story: live.story, player: live.player } : null),
    every(ms, fn) {
      timers.push(window.setInterval(() => !disposed && fn(), ms));
    },
    after(ms, fn) {
      timers.push(window.setTimeout(() => !disposed && fn(), ms));
    },
    onDispose(fn) {
      disposers.push(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      for (const t of timers) {
        clearInterval(t);
        clearTimeout(t);
      }
      for (const fn of disposers.splice(0)) fn();
      for (const thing of [...owned].reverse()) {
        try {
          thing.release();
        } catch (err) {
          console.warn('VStory stage: release threw', err);
        }
      }
      owned.clear();
      root.remove();
    },
  };
  if (bar) wireTransport(bar, stage, () => live, restart);
  return stage;
}

export type { IStory };
