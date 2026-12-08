// Shared Swiper stage: sized scene box, caption, readout, control bar, lifecycle and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, builds its own `.swiper` markup with
// `h()` (shared/dom.ts) into `stage.root`, writes its own `new Swiper(...)` call wrapped in
// `stage.own(...)`, and ends with `return stage.dispose`. The stage holds no Swiper code on
// purpose: the options and modules an example is about stay in its source.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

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

export interface Stage extends Lifecycle {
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
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'swiper', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const height = preview ? 200 : (opts.height ?? 380);
  const pad = preview ? Math.min(opts.padding ?? 0, 8) : (opts.padding ?? 0);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  // `.sw-card` lets an example's style.css lift pagination clear of the card's caption line.
  root.className = preview ? 'sw-card' : 'sw-full';
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none;overflow:hidden;
    box-sizing:border-box;padding:${pad}px;background:#0f1218;color:#eef0f5;
    border-radius:${preview ? 0 : 10}px;--swiper-theme-color:#7aa2ff`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;z-index:40;font:11px/1.3 ui-monospace,monospace;color:#c9cfdb;pointer-events:none;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000'
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:760px;min-height:1.45em';
  wrap.append(root);
  // In a card the caption overlays the scene, so it sits on the card box, not in the scene.
  const cardBox = preview ? document.createElement('div') : null;
  if (cardBox) {
    cardBox.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none`;
    root.replaceWith(cardBox);
    cardBox.append(root, caption);
    wrap.replaceChildren(cardBox);
  } else {
    wrap.append(caption);
  }

  let panel: HTMLPreElement | null = null;
  if (!preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `margin:0;padding:8px 12px;max-width:${width}px;width:100%;box-sizing:border-box;
      max-height:220px;overflow:auto;font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);
      background:var(--bg-surface);border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;display:none`;
    wrap.append(panel);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:760px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    wrap.append(bar);
  }
  el.append(wrap);

  // Registered first, so it runs last: owned swipers are destroyed after every other cleanup,
  // newest first (a thumbs or controller pair frees its follower before its leader).
  const owned: Destroyable[] = [];
  life.onDispose(() => {
    for (const thing of owned.reverse()) {
      try {
        thing.destroy(true, true);
      } catch (err) {
        console.error('swiper: destroy failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    width,
    height,
    bar,
    preview,
    own(thing) {
      if (life.disposed) thing.destroy(true, true);
      else owned.push(thing);
      return thing;
    },
    say(text) {
      caption.textContent = text;
    },
    info(text) {
      if (!panel) return;
      panel.textContent = text;
      panel.style.display = text ? 'block' : 'none';
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
