// @vitest-environment happy-dom
// light-shadow-camera-and-map on A-Frame's real light: a new shadow map size drops the old render target, which
// three.js would otherwise keep at its first size, and the frustum is drawn where the shadow camera is
import type * as THREE from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { cardStage, loadExample, sceneMarkup } from './aframe-card-stage.ts';
import { drawnExample } from './aframe-drawn.ts';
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

async function fullView() {
  const view = await drawnExample('light-shadow-camera-and-map');
  dispose = view.dispose;
  return view;
}

it('draws the frustum where the shadow camera is, around the box', async () => {
  const { scene } = await fullView();
  const sun = scene.querySelector('#sun')!;
  const { shadow } = sun.getObject3D('light') as THREE.DirectionalLight;
  scene.object3D.updateMatrixWorld();
  shadow!.updateMatrices(sun.getObject3D('light') as THREE.DirectionalLight);
  // The next frame's: the helper shares the matrix the shadow pass has just written.
  scene.object3D.updateMatrixWorld();
  const { camera } = shadow!;
  const round = (m: THREE.Matrix4): number[] => m.toArray().map((n) => Number(n.toFixed(6)));
  expect(round(sun.getObject3D('cameraHelper')!.matrixWorld)).toEqual(round(camera.matrixWorld));

  const inView = (selector: string): boolean => {
    const { x, y, z } = scene.querySelector(selector)!.object3D.getWorldPosition(new AFRAME.THREE.Vector3()).project(camera);
    return [x, y, z].every((n) => Math.abs(n) < 1);
  };
  expect(inView('a-box')).toBe(true);
  expect(inView('a-sphere')).toBe(true);
});

it('the caption follows the sliders', async () => {
  const { bar, captions } = await fullView();
  expect(captions.at(-1)).toContain('frustum ±3, shadow map 512');
  const [frustum, size] = [...bar.querySelectorAll('input')];
  frustum!.value = '5';
  frustum!.dispatchEvent(new Event('input'));
  size!.value = '1024';
  size!.dispatchEvent(new Event('input'));
  expect(captions.at(-1)).toContain('frustum ±5, shadow map 1024');
});
