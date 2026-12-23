// @vitest-environment happy-dom
// Runs A-Frame example cards against a stand-in scene: what their timers and listeners do to it
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Example, FrameEntry, Stage } from '../packages/aframe/shared/frame.ts';
import type { AFrame, Scene } from '../packages/aframe/shared/types.ts';
import { registerIntersectionSpawn } from '../packages/aframe/shared/voxel.ts';

/** The example a main.ts hands its host, as it does inside its iframe. */
async function loadExample(slug: string): Promise<Example> {
  vi.resetModules();
  let entry: FrameEntry | undefined;
  window.__aframeHost = { start: (e) => void (entry = e) };
  await import(`../packages/aframe/examples/${slug}/main.ts`);
  if (!entry) throw new Error(`${slug} did not start`);
  return entry.example;
}

/** A card's stage on `scene`; tick() runs every timer the example set once. */
function cardStage(scene: HTMLElement) {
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

let dispose = (): void => {};
beforeEach(() => {
  document.body.innerHTML = '';
});
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
});

/** What a cursor event carries: where the ray hit, and the face it hit. */
function hitDetail(x: number) {
  const vec = (vx: number, vy: number, vz: number) => {
    const v = { x: vx, y: vy, z: vz, clone: () => vec(vx, vy, vz), multiplyScalar: () => v, add: () => v };
    return v;
  };
  return { intersection: { point: vec(x, 0, 0), face: { normal: vec(0, 1, 0) } } };
}
const cursorClick = (x = 0) => new CustomEvent('click', { bubbles: true, detail: hitDetail(x) });

describe('mc-click-spawn-listener', () => {
  async function mounted(preview: boolean) {
    const example = await loadExample('mc-click-spawn-listener');
    const scene = document.createElement('div');
    const ground = document.createElement('div');
    scene.append(ground);
    document.body.append(scene);
    Object.assign(scene, { canvas: document.createElement('canvas') });
    const card = cardStage(scene);
    dispose = card.dispose;
    await example.run!({ ...card.stage, preview });
    /** cursor.js twoWayEmit: one event on the cursor's element (the scene), one on the entity hit. */
    const click = (): void => {
      scene.dispatchEvent(cursorClick());
      ground.dispatchEvent(cursorClick());
    };
    return { click, voxels: () => [...scene.querySelectorAll('[mixin=voxel]')] };
  }

  it('adds one voxel per click', async () => {
    const { click, voxels } = await mounted(false);
    click();
    expect(voxels()).toHaveLength(1);
    click();
    expect(voxels()).toHaveLength(2);
  });

  it('stops growing in a card', async () => {
    const { click, voxels } = await mounted(true);
    for (let i = 0; i < 100; i++) click();
    expect(voxels().length).toBeGreaterThan(0);
    expect(voxels().length).toBeLessThanOrEqual(20);
  });

  it('keeps every voxel the reader placed in the full view', async () => {
    const { click, voxels } = await mounted(false);
    for (let i = 0; i < 100; i++) click();
    expect(voxels()).toHaveLength(100);
  });
});

describe('intersection-spawn', () => {
  /** The component on a cursor inside a scene, with A-Frame's part (el, data, sceneEl) filled in by hand. */
  function attached(max: number) {
    let definition: Record<string, unknown> = {};
    registerIntersectionSpawn({ registerComponent: (_: string, def: typeof definition) => void (definition = def) } as unknown as AFrame);
    const scene = document.createElement('div');
    const cursor = document.createElement('div');
    scene.append(cursor);
    const counts: number[] = [];
    Object.assign(scene, { emit: (_: string, d: { count: number }) => void counts.push(d.count) });
    Object.assign(cursor, { sceneEl: scene });
    const component = Object.assign(Object.create(definition) as { init(): void }, { el: cursor, data: { event: 'click', mixin: 'voxel', max } });
    component.init();
    const spawn = (n: number): void => {
      for (let i = 0; i < n; i++) cursor.dispatchEvent(cursorClick(i));
    };
    return { spawn, counts, voxels: () => [...scene.querySelectorAll('[mixin=voxel]')] };
  }

  it('clears the build and starts over past max', () => {
    const { spawn, voxels, counts } = attached(3);
    spawn(3);
    const built = voxels();
    spawn(1);
    expect(voxels()).toHaveLength(1);
    expect(built).not.toContain(voxels()[0]);
    expect(counts).toEqual([1, 2, 3, 1]);
  });

  it('keeps them all without a max', () => {
    const { spawn, voxels } = attached(0);
    spawn(50);
    expect(voxels()).toHaveLength(50);
  });

  it('is capped by its card', async () => {
    const example = await loadExample('mc-intersection-spawn');
    const scene = document.createElement('div');
    const set: unknown[][] = [];
    const cursor = Object.assign(document.createElement('div'), { id: 'cursor', setAttribute: (...args: unknown[]) => void set.push(args) });
    scene.append(cursor);
    const card = cardStage(scene);
    dispose = card.dispose;
    await example.run!(card.stage);
    expect(set).toContainEqual(['intersection-spawn', 'max', expect.any(Number)]);
  });
});

describe('wasd-controls-camera', () => {
  it('holds one key at a time and turns back at both ends of the row', async () => {
    const example = await loadExample('wasd-controls-camera');
    const position = { x: 0, y: 1.6, z: 0 };
    const scene = document.createElement('div');
    const cam = document.createElement('div');
    cam.id = 'cam';
    Object.assign(cam, { object3D: { position } });
    scene.append(cam);
    const held = new Set<string>();
    const down = (e: Event): void => void held.add((e as KeyboardEvent).code);
    const up = (e: Event): void => void held.delete((e as KeyboardEvent).code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    const card = cardStage(scene);
    dispose = () => {
      card.dispose();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    await example.run!(card.stage);
    const path: number[] = [];
    for (let i = 0; i < 400; i++) {
      expect([...held], `step ${i}`).toHaveLength(1);
      position.z += held.has('KeyW') ? -1 : 1;
      path.push(position.z);
      // A-Frame forgets the held keys when the page is hidden (wasd-controls.js onBlur).
      if (i === 200) held.clear();
      card.tick();
    }
    // The boxes stand from z = -3 to -36, the ground ends at -45.
    expect(Math.min(...path)).toBeGreaterThan(-36);
    expect(Math.max(...path)).toBeLessThanOrEqual(3);
    expect(Math.min(...path.slice(200))).toBeLessThan(-15);
    expect(Math.max(...path.slice(200))).toBeGreaterThan(-6);
  });
});

describe('renderer-tone-mapping-exposure', () => {
  it('sends the renderer system whole objects', async () => {
    const example = await loadExample('renderer-tone-mapping-exposure');
    const calls: unknown[][] = [];
    const scene = { setAttribute: (...args: unknown[]) => void calls.push(args), getAttribute: () => calls.at(-1)?.[1] };
    const card = cardStage(scene as unknown as HTMLElement);
    dispose = card.dispose;
    await example.run!(card.stage);
    card.tick();
    expect(calls).toEqual([['renderer', { toneMapping: 'ACESFilmic', exposure: 1.4 }]]);
    card.tick();
    expect(calls.at(-1)).toEqual(['renderer', { toneMapping: 'linear', exposure: 1.4 }]);
  });
});
