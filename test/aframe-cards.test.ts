// @vitest-environment happy-dom
// Runs A-Frame example cards against a stand-in scene: what their timers and listeners do to it
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import type { AFrame } from '../packages/aframe/shared/types.ts';
import { registerIntersectionSpawn } from '../packages/aframe/shared/voxel.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';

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

/** A full view's stage on `scene`, with a control bar. */
function fullStage(scene: HTMLElement) {
  const bar = document.createElement('div');
  return { bar, stage: { ...cardStage(scene).stage, preview: false, bar } as Stage };
}

describe('entity-destroy', () => {
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(HTMLElement.prototype, 'destroy');
  });

  async function mounted() {
    vi.useFakeTimers();
    // A-Frame's elements have destroy(); happy-dom's plain ones get a stand-in.
    const destroy = vi.fn();
    Object.assign(HTMLElement.prototype, { destroy });
    const example = await loadExample('entity-destroy');
    const scene = document.createElement('div');
    scene.innerHTML = '<div id="holder"><a-box id="e"></a-box></div><div id="board"></div>';
    const { stage, bar } = fullStage(scene);
    await example.run!(stage);
    const click = (label: string): void => [...bar.querySelectorAll('button')].find((b) => b.textContent === label)!.click();
    return { destroy, click, boxes: () => scene.querySelectorAll('#holder a-box').length };
  }

  it('puts back one box however often the button is clicked while it is gone', async () => {
    const { click, boxes } = await mounted();
    click('removeChild + destroy()');
    click('removeChild + destroy()');
    expect(boxes()).toBe(0);
    vi.runAllTimers();
    expect(boxes()).toBe(1);
    click('removeChild + destroy()');
    expect(boxes()).toBe(0);
  });

  it('does not call destroy() as "attached" while there is no box', async () => {
    const { click, destroy } = await mounted();
    click('removeChild + destroy()');
    click('destroy() (attached)');
    expect(destroy).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    click('destroy() (attached)');
    expect(destroy).toHaveBeenCalledTimes(2);
  });
});

describe('text-fit-geometry', () => {
  it('lays the text out again at the width the slider gives the plane', async () => {
    const example = await loadExample('text-fit-geometry');
    const data: Record<string, Record<string, unknown>> = { geometry: { width: 2.4 }, text: { value: 'fit' } };
    let laidOutAt: unknown = 2.4;
    const updateLayout = (): void => void (laidOutAt = data['geometry']!['width']);
    const fit = {
      components: { text: { updateLayout } },
      getAttribute: (name: string) => data[name],
      // As A-Frame does: a component updates only when its own data changes.
      setAttribute: (name: string, prop: string, value: unknown) => {
        if (data[name]![prop] === value) return;
        data[name]![prop] = value;
        if (name === 'text') updateLayout();
      },
    };
    const { stage, bar } = fullStage({ querySelector: () => fit } as unknown as HTMLElement);
    await example.run!(stage);
    const input = bar.querySelector('input')!;
    input.value = '1.2';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(data['geometry']!['width']).toBe(1.2);
    expect(laidOutAt).toBe(1.2);
  });
});

describe('stats-panel', () => {
  /** Where the added spheres stand. */
  const added = (scene: HTMLElement) =>
    [...scene.querySelectorAll('a-sphere[data-extra]')].map((s) => s.getAttribute('position')!.split(' ').map(Number) as [number, number, number]);
  /** Fails unless every sphere has a place of its own and the default camera (y 1.6, fov 80, facing -z) sees all of it, top to bottom. */
  function expectInView(spheres: ReturnType<typeof added>, when: string): void {
    const half = (40 * Math.PI) / 180;
    // How far the centre is inside the view's top or bottom plane; the spheres' radius is 0.25.
    for (const [, y, z] of spheres) expect(-z * Math.sin(half) - Math.abs(y - 1.6) * Math.cos(half), `${when}: y ${y} at z ${z}`).toBeGreaterThan(0.25);
    expect(new Set(spheres.map(String)).size, when).toBe(spheres.length);
  }

  it('keeps every sphere its card adds in view, round after round', async () => {
    const example = await loadExample('stats-panel');
    const scene = document.createElement('div');
    const card = cardStage(scene);
    dispose = card.dispose;
    await example.run!(card.stage);
    const counts: number[] = [];
    for (let i = 1; i <= 60; i++) {
      card.tick();
      counts.push(added(scene).length);
      expectInView(added(scene), `tick ${i}`);
    }
    expect(Math.max(...counts)).toBe(30);
    expect(Math.min(...counts)).toBe(0);
  });

  it('keeps them in view however often the full view adds and removes', async () => {
    const example = await loadExample('stats-panel');
    const scene = document.createElement('div');
    const { stage, bar } = fullStage(scene);
    await example.run!(stage);
    const [add, remove] = [...bar.querySelectorAll('button')];
    for (let i = 0; i < 10; i++) add!.click();
    expect(added(scene)).toHaveLength(200);
    expectInView(added(scene), 'after 10 adds');
    for (let i = 0; i < 7; i++) remove!.click();
    for (let i = 0; i < 4; i++) add!.click();
    expect(added(scene)).toHaveLength(140);
    expectInView(added(scene), 'after removing and adding again');
  });
});
