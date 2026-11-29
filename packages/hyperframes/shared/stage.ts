// Shared HyperFrames stage: plays a composition in the player, card or full view
//
// Every example: `const stage = createStage(el, ctx)`, then `await stage.play(composition)` with
// the composition HTML it imports from its own `composition.html?raw`. The stage swaps the docs'
// CDN script URLs for bundled copies (shared/libs.ts), serves `files` from memory, and gives
// the player card or full-view settings. Traps are in shared/traps.md.
import '@hyperframes/player';
import type { HyperframesPlayer } from '@hyperframes/player';
import type { MountContext } from '@/types.ts';
import { headFirst, serveFiles, swapPaths } from './files.ts';
import { localize } from './libs.ts';

export type { HyperframesPlayer };

export interface PlayOptions {
  /**
   * Files the composition points at by relative path (`compositions/intro.html`,
   * `assets/logo.png`). A `data:` or `blob:` value is used as it is; an HTML string is localized
   * and served from memory (shared/files.ts). Every `"path"` and `"./path"` in the composition
   * (and in the other HTML files) is replaced by its URL.
   */
  files?: Record<string, string>;
  /** Player attributes to set besides the stage's own (`{ 'range-start': '1' }`). */
  attrs?: Record<string, string>;
  /** Leave the player paused at 0 instead of autoplaying (a card then needs its own play()). */
  paused?: boolean;
  /** Turn off `loop` (full view only). */
  once?: boolean;
  /** Composition width and height for the box's aspect ratio (default 1920 × 1080). */
  size?: [number, number];
  /** Where to put the player (default the stage's `screen`). */
  parent?: HTMLElement;
}

export interface Stage {
  preview: boolean;
  /** The column every part goes in: screen, caption, bar, panels. */
  box: HTMLDivElement;
  /** The box the player fills. */
  screen: HTMLDivElement;
  /** Control bar under the player; null in a card. */
  bar: HTMLElement | null;
  /**
   * Plays a composition: localizes it, creates the player with card or full-view settings and
   * resolves with it once it is in the page (before `ready`). A second call into the same parent
   * replaces that parent's player; `parent` lets one example show several players side by side.
   */
  play(html: string, opts?: PlayOptions): Promise<HyperframesPlayer>;
  /** The player made last, or null before the first `play()`. */
  readonly player: HyperframesPlayer | null;
  /** A caption line under the player (small, over the frame's foot, in a card). */
  say(text: string, tone?: 'info' | 'warn'): void;
  /** A monospace panel under the bar for event logs and readouts; null in a card. */
  panel(): HTMLPreElement | null;
  /** Runs `fn` every `ms` until dispose. */
  every(ms: number, fn: () => void): void;
  /** Runs `fn` once after `ms`, unless disposed first. */
  after(ms: number, fn: () => void): void;
  /** Adds a listener that is removed on dispose. */
  listen<K extends string>(target: EventTarget, type: K, fn: (e: CustomEvent) => void): void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export interface StageOptions {
  /** Full-view width cap in CSS px (default 880). */
  width?: number;
  /** One line under the player in the full view, such as "Drag the scrubber". */
  hint?: string;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const box = document.createElement('div');
  box.style.cssText = preview
    ? 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center'
    : `display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:${opts.width ?? 880}px;margin:0 auto`;
  el.append(box);

  const screen = document.createElement('div');
  screen.style.cssText = preview
    ? 'position:relative;height:100%;max-width:100%;background:#000'
    : 'position:relative;width:100%;background:#000;border-radius:8px;overflow:hidden';
  box.append(screen);

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;bottom:4px;z-index:3;font:11px/1.3 ui-monospace,monospace;color:var(--fg-2);pointer-events:none;text-shadow:0 1px 2px #000'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;min-height:1.4em';
  box.append(caption);

  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center';
    hint.textContent = opts.hint;
    box.append(hint);
  }
  let bar: HTMLElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px';
    box.append(bar);
  }

  const timers = new Set<number>();
  const disposers: (() => void)[] = [];
  let player: HyperframesPlayer | null = null;
  let disposed = false;

  const guard = (fn: () => void) => (): void => {
    if (disposed) return;
    try {
      fn();
    } catch (err) {
      console.error('hyperframes example callback failed', err);
    }
  };

  const stage: Stage = {
    preview,
    box,
    screen,
    bar,
    get player() {
      return player;
    },
    get disposed() {
      return disposed;
    },
    async play(html, o = {}) {
      const { urls, shim } = await serveFiles(o.files ?? {});
      const doc = headFirst(swapPaths(await localize(html), urls), shim);
      if (disposed) throw new Error('hyperframes stage: disposed before the composition was ready');
      const [w, h] = o.size ?? [1920, 1080];
      const parent = o.parent ?? screen;
      if (parent === screen) screen.style.aspectRatio = `${w} / ${h}`;
      for (const old of parent.querySelectorAll(':scope > hyperframes-player')) old.remove();
      // The package declares no HTMLElementTagNameMap entry, so the element is cast to its class.
      const p = document.createElement('hyperframes-player') as HyperframesPlayer;
      p.style.cssText = 'display:block;width:100%;height:100%';
      const attrs: Record<string, string> = { width: String(w), height: String(h), muted: '', 'audio-locked': '' };
      if (preview) {
        // Cards: no input, no sound, no loading cards; a small shader capture keeps them light.
        if (!o.paused) attrs['autoplay'] = '';
        Object.assign(attrs, {
          loop: '',
          'disable-click-to-play': '',
          'disable-fullscreen': '',
          'assets-loading-ui': 'none',
          'shader-loading': 'none',
          'shader-capture-scale': '0.25',
        });
      } else {
        attrs['controls'] = '';
        // Shader transitions pre-capture every frame of each transition as a texture: at the
        // default scale 1 two 1080p transitions held ~1 GB. Half scale is a quarter of that.
        attrs['shader-capture-scale'] = '0.5';
        if (!o.paused) attrs['autoplay'] = '';
        if (!o.once) attrs['loop'] = '';
      }
      for (const [k, v] of Object.entries({ ...attrs, ...o.attrs })) p.setAttribute(k, v);
      p.addEventListener('error', (e) => {
        const message = (e as CustomEvent<{ message?: string }>).detail?.message ?? 'player error';
        console.error('hyperframes example:', message);
        stage.say(message, 'warn');
      });
      p.setAttribute('srcdoc', doc);
      parent.append(p);
      player = p;
      return p;
    },
    say(text, tone = 'info') {
      caption.textContent = text;
      caption.style.color = tone === 'warn' ? 'var(--orange, #f0a040)' : 'var(--fg-2)';
    },
    panel() {
      if (preview) return null;
      const pre = document.createElement('pre');
      pre.style.cssText = `align-self:stretch;margin:0;padding:8px 10px;max-height:220px;overflow:auto;
        font:12px/1.45 ui-monospace,monospace;color:var(--fg-2);background:var(--bg-surface);border-radius:6px;white-space:pre-wrap`;
      box.append(pre);
      return pre;
    },
    every(ms, fn) {
      if (!disposed) timers.add(window.setInterval(guard(fn), ms));
    },
    after(ms, fn) {
      if (disposed) return;
      const id = window.setTimeout(() => {
        timers.delete(id);
        guard(fn)();
      }, ms);
      timers.add(id);
    },
    listen(target, type, fn) {
      const handler = (e: Event): void => guard(() => fn(e as CustomEvent))();
      target.addEventListener(type, handler);
      disposers.push(() => target.removeEventListener(type, handler));
    },
    onDispose(fn) {
      if (disposed) fn();
      else disposers.push(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const id of timers) {
        clearTimeout(id);
        clearInterval(id);
      }
      timers.clear();
      for (const fn of disposers.splice(0).reverse()) {
        try {
          fn();
        } catch (err) {
          console.error('hyperframes example cleanup failed', err);
        }
      }
      // Removing the player tears down its iframe, and with it the runtime, timelines and media.
      for (const p of box.querySelectorAll('hyperframes-player')) p.remove();
      player = null;
      box.remove();
    },
  };
  return stage;
}
