// Loads A-Frame examples outside their iframe and gives them a card's stage on a stand-in scene
import { vi } from 'vitest';
import type { Example, FrameEntry, Stage } from '../packages/aframe/shared/frame.ts';
import type { Scene } from '../packages/aframe/shared/types.ts';

/** The example a main.ts hands its host, as it does inside its iframe. Delete `window.__aframeHost` afterwards. */
export async function loadExample(slug: string): Promise<Example> {
  vi.resetModules();
  let entry: FrameEntry | undefined;
  window.__aframeHost = { start: (e) => void (entry = e) };
  await import(`../packages/aframe/examples/${slug}/main.ts`);
  if (!entry) throw new Error(`${slug} did not start`);
  return entry.example;
}

/** The markup of an example's scene, parsed but never attached, so nothing loads. */
export function sceneMarkup({ scene }: Example): Document {
  return new DOMParser().parseFromString(typeof scene === 'function' ? scene({ preview: true }) : scene, 'text/html');
}

/** happy-dom has no canvas. This 2D context takes every call and draws nothing, for textures painted in code. */
export function stubCanvas(): void {
  const context: unknown = new Proxy(() => context, { get: () => context, set: () => true });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
}

/** A card's stage on `scene`; tick() runs every timer the example set once, whatever its `ms`. */
export function cardStage(scene: HTMLElement) {
  const timers: { ms: number; fn: (i: number) => unknown; i: number }[] = [];
  const disposers: (() => void)[] = [];
  const stage = {
    preview: true,
    scene: scene as unknown as Scene,
    bar: null,
    readout: () => null,
    caption: () => {},
    every: (ms: number, fn: (i: number) => void) => void timers.push({ ms, fn, i: 0 }),
    onDispose: (fn: () => void) => void disposers.push(fn),
  } as unknown as Stage;
  return {
    stage,
    timers: timers as readonly { readonly ms: number }[],
    tick: () => timers.forEach((t) => void t.fn(++t.i)),
    dispose: () => disposers.forEach((fn) => fn()),
  };
}
