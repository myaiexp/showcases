// Shared tsParticles stage: a sized scene, caption, control bar, ghost pointer, cleanup
//
// Every example: `const stage = await createStage(el, ctx)`, then
// `stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ... } }))`,
// and returns `stage.dispose`. createStage waits for the page-wide plugin registration
// (shared/engine.ts). Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import { particlesReady } from './engine.ts';
import { createGhost, type Ghost } from './ghost.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

/** The scene's own background, under the canvas (a `background` option paints over it). */
export const INK = '#0b0e14';

type Opts<O> = Omit<O, 'label' | 'signal'>;

export interface StageOptions {
  /** Full-view scene height in CSS px (default 420). */
  height?: number;
  /** Full-view width cap in CSS px (default 760). */
  width?: number;
  /** One line under the scene in the full view, such as "Click to add particles". */
  hint?: string;
}

export interface Stage extends Lifecycle {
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
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
}

export async function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Promise<Stage> {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'tsparticles', parent: ctx.signal });

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);
  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const height = preview ? 200 : (opts.height ?? 420);

  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;flex:none;
    border-radius:${preview ? 0 : 8}px;background:${INK}`;
  box.append(root);

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;z-index:3;font:11px/1.3 ui-monospace,monospace;color:var(--fg-2);pointer-events:none;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;max-width:760px;min-height:1.4em';
  if (preview) root.append(caption);
  else box.append(caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:760px';
    hint.textContent = opts.hint;
    box.append(hint);
  }
  let bar: HTMLDivElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:780px';
    box.append(bar);
  }

  // Registered first, so it runs last: containers go after the example's own cleanups.
  const owned: { destroy(): void }[] = [];
  life.onDispose(() => {
    for (const thing of owned.reverse()) {
      try {
        thing.destroy();
      } catch (err) {
        console.error('tsparticles: destroy failed', err);
      }
    }
    box.remove();
  });
  const signal = life.signal;

  const stage: Stage = {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    bar,
    box,
    preview,
    width,
    height,
    own(thing) {
      if (!thing) throw new Error('tsparticles: nothing to own (load() resolved undefined)');
      if (life.disposed) thing.destroy();
      else owned.push(thing);
      return thing;
    },
    say(text) {
      caption.textContent = text;
    },
    ghost: createGhost(root, life.frame),
    demo(ms, fn) {
      if (preview) {
        life.after(300, fn);
        life.every(ms, fn);
      } else {
        life.after(500, fn);
      }
    },
    button: (label, onClick) => (bar ? controls.button(bar, { label, onClick, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
  };

  await particlesReady();
  return stage;
}
