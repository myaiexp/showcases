// @vitest-environment happy-dom
// light-shadow-camera-and-map on A-Frame's real light: a new shadow map size drops the old render target, which
// three.js would otherwise keep at its first size
import type * as THREE from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { cardStage, loadExample, sceneMarkup } from './aframe-card-stage.ts';
import { AFRAME, entityScene, plainEntity } from './aframe-entities.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
  document.body.replaceChildren();
});

it('the shadow map size slider makes three.js allocate a map of the new size', async () => {
  const example = await loadExample('light-shadow-camera-and-map');
  const { scene } = await entityScene('');
  scene.systems.light = new AFRAME.systems.light(scene);
  scene.innerHTML = plainEntity(sceneMarkup(example).querySelector('#sun')!, () => true);
  await vi.waitFor(() => expect(scene.querySelector('#sun')!.getObject3D('light')).toBeDefined());
  const card = cardStage(scene);
  dispose = card.dispose;
  const bar = document.createElement('div');
  await example.run!({ ...card.stage, preview: false, bar, AFRAME } as unknown as Stage);

  const { shadow } = scene.querySelector('#sun')!.getObject3D('light') as THREE.DirectionalLight;
  const input = [...bar.querySelectorAll('label')].find((l) => l.textContent!.includes('shadow map size'))!.querySelector('input')!;
  for (const size of [64, 2048]) {
    // What WebGLShadowMap allocates when it finds no map.
    const old = new AFRAME.THREE.WebGLRenderTarget(shadow!.mapSize.x, shadow!.mapSize.y);
    const freed = vi.fn();
    old.addEventListener('dispose', freed);
    shadow!.map = old;
    input.value = String(size);
    input.dispatchEvent(new Event('input'));
    expect(shadow!.mapSize.toArray()).toEqual([size, size]);
    expect(shadow!.map === null, 'the old map is dropped').toBe(true);
    expect(freed).toHaveBeenCalledOnce();
  }
});
