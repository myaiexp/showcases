// @vitest-environment happy-dom
// Cards that plug a light into an entity and take it out again, on A-Frame's own light system: the scene is lit on
// every beat. aframe-switch-effects.test.ts checks basic-scene-lighting.
import { afterEach, expect, it } from 'vitest';
import type * as THREE from 'three';
import { cardStage, loadExample } from './aframe-card-stage.ts';
import { AFRAME, entitiesLoaded, entityScene } from './aframe-entities.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
  document.body.replaceChildren();
});

const DEFAULTS = ['AmbientLight', 'DirectionalLight'];

it.each([
  // The log's board is a plain element: a text component would load a font.
  ['entity-component-events', '<a-entity id="e"></a-entity><div id="board"></div>', [DEFAULTS, ['PointLight']]],
  ['entity-compose-components', '<a-entity id="thing"></a-entity>', [DEFAULTS, DEFAULTS, ['PointLight']]],
])('%s', async (slug, markup, round) => {
  const example = await loadExample(slug);
  const { scene } = await entityScene(markup);
  for (const name of ['light', 'geometry', 'material']) scene.systems[name] = new AFRAME.systems[name](scene);
  // A real scene's `loaded` event is what adds the default lights, before run().
  scene.dispatchEvent(new Event('loaded'));
  const card = cardStage(scene);
  dispose = card.dispose;

  const lights = async (): Promise<string[]> => {
    await entitiesLoaded(scene);
    const types: string[] = [];
    scene.object3D.traverse((o) => void ((o as THREE.Light).isLight && types.push(o.type)));
    return types.sort();
  };

  await example.run!(card.stage);
  const seen = [await lights()];
  while (seen.length < round.length * 3) {
    card.tick();
    seen.push(await lights());
  }
  expect(seen).toEqual([...round, ...round, ...round]);
});
