// Loads an A-Frame example's module and stands in for its card's stage, for tests without WebGL
import { vi } from 'vitest';
import type { Example, FrameEntry, Stage } from '../packages/aframe/shared/frame.ts';
import type { Scene } from '../packages/aframe/shared/types.ts';

/** The example a main.ts hands its host, as it does inside its iframe. */
export async function loadExample(slug: string): Promise<Example> {
  vi.resetModules();
  let entry: FrameEntry | undefined;
  window.__aframeHost = { start: (e) => void (entry = e) };
  await import(`../packages/aframe/examples/${slug}/main.ts`);
  if (!entry) throw new Error(`${slug} did not start`);
  return entry.example;
}

/** A card's stage on `scene`; tick() runs every timer the example set once. */
export function cardStage(scene: HTMLElement) {
  const timers: { fn: (i: number) => unknown; i: number }[] = [];
  const disposers: (() => void)[] = [];
  const stage = {
    preview: true,
    scene: scene as unknown as Scene,
    bar: null,
    readout: () => null,
    caption: () => {},
    every: (_ms: number, fn: (i: number) => void) => void timers.push({ fn, i: 0 }),
    onDispose: (fn: () => void) => void disposers.push(fn),
  } as unknown as Stage;
  return {
    stage,
    tick: () => timers.forEach((t) => void t.fn(++t.i)),
    dispose: () => disposers.forEach((fn) => fn()),
  };
}
