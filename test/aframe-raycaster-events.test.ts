// @vitest-environment happy-dom
// The raycaster-entity-events example on A-Frame's real raycaster: its log names the box the ray reaches
import { afterEach, expect, it } from 'vitest';
import { cardStage, loadExample, sceneMarkup } from './aframe-card-stage.ts';
import { AFRAME, entityScene, plainEntity } from './aframe-entities.ts';

afterEach(() => {
  delete window.__aframeHost;
  document.body.replaceChildren();
});

it('names each box as the ray reaches it, and none as it leaves', async () => {
  const example = await loadExample('raycaster-entity-events');
  const doc = sceneMarkup(example);
  const { scene, frame } = await entityScene(
    [...doc.querySelectorAll('#ray, a-box')].map((el) => plainEntity(el, (name) => name !== 'color')).join(''),
  );
  // The geometry component needs a real scene, so the boxes get the mesh it would make.
  for (const box of scene.querySelectorAll('[lights-up]')) {
    box.setObject3D('mesh', new AFRAME.THREE.Mesh(new AFRAME.THREE.BoxGeometry(), new AFRAME.THREE.MeshBasicMaterial()));
  }
  const captions: string[] = [];
  await example.run!({ ...cardStage(scene).stage, preview: false, bar: null, caption: (text: string) => void captions.push(text) });
  // One sweep of the ray's own animation, from the left to the right.
  for (let t = 0; t < 5000; t += 50) frame(50);
  expect(captions.map((text) => /closest-entity-changed \((.*)\)/.exec(text)?.[1])).toEqual(['near', 'none', 'far', 'none', 'side', 'none']);
});
