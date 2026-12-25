// @vitest-environment happy-dom
// Tests what A-Frame examples print on their text boards, and that it follows the entity they change
import { afterEach, describe, expect, it } from 'vitest';
import type { AFrame } from '../packages/aframe/shared/types.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
});

/**
 * Primitives watch their attributes with a MutationObserver (a-node.js), so a mapped attribute reaches
 * its component in a microtask, after setAttribute has returned. This waits until those have run.
 */
const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

/** A card that changes its entity redraws the scene's text board, as the full view's controls do. */
describe('cards whose board reports the entity they change', () => {
  /** A scene of `subject` (every other entity is inert) and the text last written on its board. */
  async function mounted(slug: string, subject: string, el: object, AFRAME: object = {}) {
    const example = await loadExample(slug);
    const shown = { board: '' };
    const board = { setAttribute: (_: string, __: string, text: string) => void (shown.board = text) };
    const inert = { getAttribute: () => ({ x: 0, y: 0, z: 0 }), setAttribute: () => {} };
    const scene = { querySelector: (sel: string) => (sel === '#board' ? board : sel === subject ? el : inert) };
    const card = cardStage(scene as unknown as HTMLElement);
    dispose = card.dispose;
    await example.run!(Object.assign(card.stage, { AFRAME }));
    return { shown, tick: card.tick };
  }

  it('mixins-merging shows the mixins now set', async () => {
    let mixin = 'wide tall box';
    const { shown, tick } = await mounted('mixins-merging', '#e', {
      setAttribute: (_: string, v: string) => void (mixin = v),
      getAttribute: (name: string) =>
        name === 'mixin' ? mixin : { primitive: 'box', depth: 0.5, height: mixin.includes('tall') ? 3 : 1, width: mixin.includes('wide') ? 3 : 1 },
    });
    expect(shown.board).toContain('height 3, depth 0.5, width 3');
    tick();
    expect(shown.board).toContain('mixin="tall box"');
    expect(shown.board).toContain('height 3, depth 0.5, width 1');
  });

  it('html-register-primitive shows the geometry the sides attribute mapped to', async () => {
    // A cone's data as A-Frame orders it: segmentsRadial comes near the end.
    const geometry = { buffer: true, primitive: 'cone', skipCache: false, height: 1.4, openEnded: false, radiusBottom: 0.8, radiusTop: 0.01, segmentsHeight: 18, segmentsRadial: 4 };
    const mappings = { 'alpha-test': 'material.alphaTest', size: 'geometry.radiusBottom', sides: 'geometry.segmentsRadial' };
    const { shown, tick } = await mounted(
      'html-register-primitive',
      '#p',
      { setAttribute: (_: string, v: number) => queueMicrotask(() => void (geometry.segmentsRadial = v)), getAttribute: () => geometry },
      { primitives: { primitives: { 'a-pyramid': { mappings } } } },
    );
    expect(shown.board).toContain('segmentsRadial 4');
    expect(shown.board).not.toContain('material.');
    tick();
    await settled();
    expect(shown.board).toContain('segmentsRadial 5');
    tick();
    await settled();
    expect(shown.board).toContain('segmentsRadial 6');
  });

  it('html-primitive-under-the-hood shows the colour the primitive now has', async () => {
    const material = { color: 'red' };
    const { shown, tick } = await mounted('html-primitive-under-the-hood', '#prim', {
      setAttribute: (_: string, v: string) => queueMicrotask(() => void (material.color = v)),
      getAttribute: (name: string) => (name === 'material' ? material : { primitive: 'box', width: 3 }),
    });
    tick();
    await settled();
    expect(shown.board).toContain('material blue');
  });

  it('component-html-forms shows the light colour now set', async () => {
    const light = { type: 'point', color: 'crimson', intensity: 1.5 };
    const { shown, tick } = await mounted('component-html-forms', '#multi', {
      setAttribute: (_: string, __: 'color', v: string) => void (light.color = v),
      getAttribute: () => light,
    });
    expect(shown.board).toContain('color crimson, intensity');
    tick();
    expect(shown.board).toContain('color #4CC3D9, intensity');
  });
});

describe('faq-render-order', () => {
  it('says what decides the order, whichever setting changed last', async () => {
    const panes = Object.fromEntries(['#p1', '#p2', '#p3'].map((id) => [id, { renderOrder: 0 }]));
    const renderer = { sortTransparentObjects: false };
    let text = '';
    const scene = {
      querySelector: (sel: string) =>
        sel === '#board' ? { setAttribute: (_: string, __: string, v: string) => void (text = v) } : { getObject3D: () => panes[sel] },
      setAttribute: (_: string, data: typeof renderer) => void Object.assign(renderer, data),
      getAttribute: () => renderer,
    };
    const card = cardStage(scene as unknown as HTMLElement);
    dispose = card.dispose;
    const bar = document.createElement('div');
    document.body.append(bar);
    await (await loadExample('faq-render-order')).run!({ ...card.stage, preview: false, bar });
    const [sorting, renderOrder] = bar.querySelectorAll<HTMLInputElement>('input[type=checkbox]');

    const expectTrueBoard = (): void => {
      const ordered = panes['#p1']!.renderOrder !== panes['#p3']!.renderOrder;
      expect(text).toContain(`sortTransparentObjects: ${renderer.sortTransparentObjects}`);
      expect(text).toContain(ordered ? 'renderOrder: 0 far, 1 middle, 2 near' : 'renderOrder: all 0');
      expect(text.includes('DOM order')).toBe(!ordered && !renderer.sortTransparentObjects);
      expect(text.includes('renderOrder decides')).toBe(ordered);
    };
    expectTrueBoard();
    for (const box of [renderOrder!, sorting!, sorting!, renderOrder!, sorting!, renderOrder!, renderOrder!, sorting!]) {
      box.click();
      expectTrueBoard();
    }
    bar.remove();
  });
});

describe('html-register-primitive', () => {
  it('gives each primitive its own defaults and mappings', async () => {
    type Definition = { defaultComponents: Record<string, { primitive?: string }>; mappings: Record<string, string> };
    type Tree = { [key: string]: unknown };
    /** Merges as A-Frame's extendDeep (deep-assign) does: a key the target lacks is copied by reference. */
    const extendDeep = (to: Tree, ...sources: Tree[]): Tree => {
      for (const from of sources) {
        for (const [key, v] of Object.entries(from)) to[key] = key in to && v && typeof v === 'object' ? extendDeep(to[key] as Tree, v as Tree) : v;
      }
      return to;
    };
    const registered: Record<string, Definition> = {};
    const AFRAME = {
      utils: { extendDeep },
      primitives: { getMeshMixin: () => ({ defaultComponents: { material: {} }, mappings: {} }) },
      registerPrimitive: (name: string, definition: Definition) => void (registered[name] = definition),
    };
    (await loadExample('html-register-primitive')).setup!(AFRAME as unknown as AFrame, { preview: true });
    expect(registered['a-crate']!.defaultComponents.geometry!.primitive).toBe('box');
    expect(registered['a-pyramid']!.defaultComponents.geometry!.primitive).toBe('cone');
    expect(Object.keys(registered['a-crate']!.mappings)).toEqual(['depth', 'height', 'width']);
    expect(Object.keys(registered['a-pyramid']!.mappings).sort()).toEqual(['height', 'sides', 'size']);
  });
});

describe('scene-properties', () => {
  it('counts the component instances behind each behavior', async () => {
    const set = (...array: object[]) => ({ inUse: false, array, markedForRemoval: [] });
    const both = {};
    let text = '';
    const scene = {
      querySelector: () => ({ setAttribute: (_: string, __: string, v: string) => void (text = v) }),
      // a-scene.js addBehavior: one entry per component name, its instances by handler.
      behaviors: { animation: { tick: set({}, {}), tock: set() }, trail: { tick: set(both), tock: set(both, {}) } },
      camera: { type: 'PerspectiveCamera', fov: 80 },
      canvas: document.createElement('canvas'),
      object3D: { type: 'Scene', children: [] },
      renderer: {},
      systems: {},
    };
    const card = cardStage(scene as unknown as HTMLElement);
    dispose = card.dispose;
    await (await loadExample('scene-properties')).run!(card.stage);
    card.tick();
    expect(text).toContain('animation 2, trail 2');
  });
});
