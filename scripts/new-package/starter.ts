// Starter shared/stage.ts and shared/traps.md text for a new package's gallery

/** CSS class prefix: word initials ('force-graph' → 'fg'), or two letters of one word ('zod' → 'zo'). */
export function classPrefix(slug: string): string {
  const words = slug.split('-').filter(Boolean);
  return words.length === 1 ? words[0]!.slice(0, 2) : words.map((w) => w[0]).join('');
}

/** A shared/stage.ts built on the shared lifecycle and controls, for the builder to extend. */
export function starterStage(slug: string, npm: string): string {
  const p = classPrefix(slug);
  return `// Shared ${npm} stage: scene box, caption, control bar, lifecycle and cleanup
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface Stage extends Lifecycle {
  /** The scene box the library draws into. */
  root: HTMLDivElement;
  /** Control bar above the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Frees \`thing\` on cleanup (after every onDispose callback) and returns it. */
  own<T extends { destroy(): void }>(thing: T): T;
  /** Sets the plain-English line under the scene. */
  say(text: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
}

export function createStage(el: HTMLElement, ctx: MountContext): Stage {
  const life = createLifecycle({ label: '${npm}', parent: ctx.signal });
  const wrap = document.createElement('div');
  wrap.className = ctx.preview ? '${p}-wrap ${p}-card' : '${p}-wrap ${p}-full';
  const bar = ctx.preview ? null : document.createElement('div');
  if (bar) bar.className = '${p}-bar';
  const root = document.createElement('div');
  root.className = '${p}-scene';
  const caption = document.createElement('div');
  caption.className = '${p}-caption';
  wrap.append(...(bar ? [bar] : []), root, caption);
  el.append(wrap);

  // Registered first, so it runs last: owned things go after every other cleanup.
  const owned: { destroy(): void }[] = [];
  life.onDispose(() => {
    for (const thing of owned.reverse()) thing.destroy();
    wrap.remove();
  });
  const signal = life.signal;

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    bar,
    preview: ctx.preview,
    own(thing) {
      if (life.disposed) thing.destroy();
      else owned.push(thing);
      return thing;
    },
    say(text) {
      caption.textContent = text;
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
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
