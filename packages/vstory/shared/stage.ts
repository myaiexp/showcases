// VStory stage: a story container, transport controls, side panel and cleanup
//
// Traps found while building against @visactor/vstory 0.0.26 are in ./traps.md (add to it).
// The ones every example meets:
// - Story sizes its canvas from `width`/`height` (the design size) and, with
//   `scaleX: 'auto', scaleY: 'auto'`, scales the whole layer to fit its container. Write every
//   story at a fixed design size with both set to 'auto', so a 260×200 card and a wide full view
//   show the same composition. The container must already have its size: `stage.dom` does.
// - `story.release()` releases its player and canvas; the stage releases owned stories on
//   cleanup. Release the story, not only the player, or the canvas stage keeps rendering.
import { registerAll, type IPlayer, type IStory } from '@visactor/vstory';
import { h } from '@/ui/dom.ts';
import type { MountContext } from '@/types.ts';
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
   * argument to wire it to the transport bar.
   */
  own<T extends Releasable>(thing: T, player?: IPlayer): T;
  /** Releases an owned story now, for examples that rebuild one. */
  release(thing: Releasable): void;
  /**
   * Plays once (`player.play(0)`); on the player's 'end' event keeps advancing it with
   * tickTo() for `hold` ms (so animations still running at totalTime finish), then plays
   * again. play(1) restarts the moment the last action ends, so a looping card would never
   * show the finished story.
   */
  play(player: IPlayer, hold?: number): void;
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

  const stage: Stage = {
    preview,
    signal,
    dom,
    panel,
    root,
    own(thing, player) {
      owned.add(thing);
      if (player && bar) wireTransport(bar, player, stage);
      // For checks from a browser console: document.querySelector('.vs-stage').__vs
      if (player) Object.assign(root, { __vs: { story: thing, player } });
      return thing;
    },
    release(thing) {
      if (owned.delete(thing)) thing.release();
    },
    play(player, hold = 2500) {
      let raf = 0;
      player.on('end', () => {
        const endAt = player.currentTime;
        const start = performance.now();
        const step = (): void => {
          if (disposed || player.state !== 'ended') return;
          const held = performance.now() - start;
          if (held >= hold) {
            player.play(0);
            return;
          }
          player.tickTo(endAt + held);
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      });
      disposers.push(() => cancelAnimationFrame(raf));
      player.play(0);
    },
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
  return stage;
}

/** Play/pause, restart and a scrubber that follows `player.currentTime` and seeks with tickTo(). */
function wireTransport(bar: HTMLElement, player: IPlayer, stage: Stage): void {
  bar.replaceChildren();
  const toggle = h('button', { class: 'btn', type: 'button' }, 'Pause');
  const restart = h('button', { class: 'btn', type: 'button' }, 'Restart');
  const scrub = h('input', { type: 'range', min: '0', max: '1000', step: '1', value: '0' });
  const time = h('output', {}, '0.0 s');
  bar.append(toggle, restart, scrub, time);

  let dragging = false;
  const label = (): void => {
    toggle.textContent = player.state === 'playing' ? 'Pause' : 'Play';
  };
  toggle.addEventListener('click', () => {
    if (player.state === 'playing') player.pause();
    else if (player.state === 'paused') player.resume();
    else player.play(0);
    label();
  });
  restart.addEventListener('click', () => {
    player.play(0);
    label();
  });
  scrub.addEventListener('pointerdown', () => {
    dragging = true;
    if (player.state === 'playing') player.pause();
    label();
  });
  scrub.addEventListener('pointerup', () => (dragging = false));
  let pending = -1;
  scrub.addEventListener('input', () => {
    if (player.state === 'playing') player.pause();
    if (pending < 0) requestAnimationFrame(() => {
      seek(player, pending);
      pending = -1;
      label();
    });
    pending = (scrub.valueAsNumber / 1000) * player.totalTime;
  });
  stage.every(100, () => {
    const total = player.totalTime || 1;
    if (!dragging) scrub.value = String(Math.round((Math.min(player.currentTime, total) / total) * 1000));
    time.textContent = `${(player.currentTime / 1000).toFixed(1)} / ${(total / 1000).toFixed(1)} s`;
    label();
  });
}

/**
 * tickTo(t) applies every action that starts before t at once, and each one's animation then
 * starts at t, so one long jump lands mid-animation. Seeking replays from 0 in 30 ms steps, the
 * way playback reaches t (a backwards tickTo resets the story first).
 */
function seek(player: IPlayer, t: number): void {
  let from = player.currentTime;
  if (t < from) {
    player.tickTo(0);
    from = 0;
  }
  for (let x = from + 30; x < t; x += 30) player.tickTo(x);
  player.tickTo(t);
}

export type { IStory };
