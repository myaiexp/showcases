// @vitest-environment happy-dom
// Examples that set their own three.js objects free the geometries and materials they replace or remove, on the real A-Frame
import type { BufferGeometry, Material, Mesh, Object3D } from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Entity } from '../packages/aframe/shared/types.ts';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { disposeObject3D } from '../packages/aframe/shared/dispose.ts';
import { cardStage, loadExample, sceneMarkup, stubCanvas } from './aframe-card-stage.ts';
import { AFRAME, entitiesLoaded, entityScene, plainEntity } from './aframe-entities.ts';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/** Every example that sets or removes an Object3D itself; geometry and material components free their own. */
const SLUGS = [
  ...new Set(
    exampleSources('aframe')
      .filter(([, src]) => /\.(?:set|remove)Object3D\(/.test(stripComments(src)))
      .map(([file]) => file.split('/')[0]!),
  ),
];

const nextFrame = (): Promise<unknown> => new Promise((resolve) => requestAnimationFrame(resolve));

type Resource = BufferGeometry | Material;

function resourcesOf(root: Object3D): Resource[] {
  const found: Resource[] = [];
  root.traverse((child) => {
    const { geometry, material } = child as Partial<Mesh>;
    if (geometry) found.push(geometry);
    if (material) found.push(...[material].flat());
  });
  return found;
}

let dispose = (): void => {};
beforeEach(stubCanvas);
afterEach(() => {
  dispose();
  dispose = () => {};
  vi.restoreAllMocks();
  delete window.__aframeHost;
  document.body.replaceChildren();
});

const registered = new Set<string>();

/** An example on its own components alone; unfreed() counts what was dropped without dispose(), wronglyFreed() what is still shown but disposed. */
async function mounted(slug: string, preview: boolean) {
  const example = await loadExample(slug);
  const components = new Set<string>();
  const systems: string[] = [];
  // The registries outlive a test, so an example's second mount only collects the names.
  const first = !registered.has(slug);
  registered.add(slug);
  example.setup?.(
    {
      ...AFRAME,
      registerComponent: (name: string, definition: never) => {
        components.add(name);
        if (first) AFRAME.registerComponent(name, definition);
      },
      registerSystem: (name: string, definition: never) => {
        systems.push(name);
        if (first) AFRAME.registerSystem(name, definition);
      },
    } as unknown as typeof AFRAME,
    { preview },
  );
  // A scene starts its systems, and each hands itself to the component of its name (system.js).
  for (const name of systems) new AFRAME.systems[name](document.createElement('div'));

  // Every geometry and material an entity ever showed, and whether it has been disposed.
  const seen = new Map<Resource, boolean>();
  const watch = (root: Object3D): void => {
    for (const resource of resourcesOf(root)) {
      if (seen.has(resource)) continue;
      seen.set(resource, false);
      resource.addEventListener('dispose', () => seen.set(resource, true));
    }
  };
  const onSet = (evt: Event): void => watch((evt as CustomEvent<{ object: Object3D }>).detail.object);
  document.body.addEventListener('object3dset', onSet);

  const own = (name: string): boolean => name === 'id' || components.has(name.split('__')[0]!);
  const markup = [...sceneMarkup(example).querySelectorAll('[id]')]
    .map((el) => (el.id === 'board' ? '<i id="board"></i>' : plainEntity(el, own)))
    .join('');
  const { scene } = await entityScene(markup);
  const entities = [...scene.querySelectorAll<Entity>('a-entity')];
  const card = cardStage(scene);
  const bar = preview ? null : document.createElement('div');
  dispose = () => {
    card.dispose();
    document.body.removeEventListener('object3dset', onSet);
  };
  await example.run!({ ...card.stage, preview, bar, AFRAME } as unknown as Stage);

  const shown = (): Set<Resource> => {
    const objects = entities.flatMap((el) => Object.values(el.object3DMap));
    objects.forEach(watch);
    return new Set(objects.flatMap(resourcesOf));
  };
  return {
    scene,
    bar: bar!,
    tick: card.tick,
    components,
    entities,
    async check(when: string): Promise<void> {
      // Materials go once their replacement has drawn.
      await nextFrame();
      await nextFrame();
      const now = shown();
      const unfreed = [...seen].filter(([r, freed]) => !freed && !now.has(r)).map(([r]) => r.type);
      const wronglyFreed = [...seen].filter(([r, freed]) => freed && now.has(r)).map(([r]) => r.type);
      expect({ unfreed, wronglyFreed }, `${slug} ${when}`).toEqual({ unfreed: [], wronglyFreed: [] });
    },
  };
}

it('keeps a material until its replacement has drawn, so the shader program they share is not compiled again', async () => {
  const { BoxGeometry, Group, Mesh, MeshBasicMaterial } = AFRAME.THREE;
  const freed: string[] = [];
  const mesh = new Mesh(new BoxGeometry(), [new MeshBasicMaterial(), new MeshBasicMaterial()]);
  mesh.geometry.addEventListener('dispose', () => freed.push('geometry'));
  for (const material of mesh.material) material.addEventListener('dispose', () => freed.push('material'));
  disposeObject3D(new Group().add(mesh));
  expect(freed).toEqual(['geometry']);
  // The first frame may run before A-Frame draws, the second runs after.
  await nextFrame();
  expect(freed).toEqual(['geometry']);
  await nextFrame();
  expect(freed).toEqual(['geometry', 'material', 'material']);
  disposeObject3D(undefined);
});

it('finds the examples to check', () => {
  expect(SLUGS).toContain('writing-box-component');
  expect(SLUGS.length).toBeGreaterThan(6);
});

it.each(SLUGS)('%s frees what its card replaces and what its components leave behind', async (slug) => {
  const card = await mounted(slug, true);
  await card.check('at the start');
  for (let n = 1; n <= 10; n++) {
    card.tick();
    await entitiesLoaded(card.scene);
    await card.check(`after beat ${n}`);
  }
  for (const el of card.entities) {
    for (const name of el.getAttributeNames()) if (card.components.has(name.split('__')[0]!)) el.removeAttribute(name);
  }
  await card.check('with its components removed');
});

it.each(SLUGS)('%s frees what its controls replace', async (slug) => {
  const full = await mounted(slug, false);
  for (let round = 1; round <= 2; round++) {
    for (const input of full.bar.querySelectorAll<HTMLInputElement>('input[type=range]')) {
      input.value = round === 1 ? input.min : input.max;
      input.dispatchEvent(new Event('input'));
      await full.check(`with a slider at ${input.value}`);
    }
    for (const select of full.bar.querySelectorAll('select')) {
      for (let i = 0; i < select.options.length; i++) {
        select.selectedIndex = i;
        select.dispatchEvent(new Event('change'));
        await full.check(`with ${select.value} selected`);
      }
    }
    for (const button of full.bar.querySelectorAll('button')) {
      button.click();
      await entitiesLoaded(full.scene);
      await full.check(`after "${button.textContent}"`);
      full.tick();
      await full.check('after a beat');
    }
  }
});
