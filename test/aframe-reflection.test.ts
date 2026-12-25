// @vitest-environment happy-dom
// Switching the scene's reflection component keeps one cube target
import type { Texture, WebGLCubeRenderTarget } from 'three';
import { afterEach, expect, it } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import type { Scene } from '../packages/aframe/shared/types.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';
import { AFRAME, entityScene } from './aframe-entities.ts';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
  document.body.replaceChildren();
});

/** Records the targets the cube camera draws into: each one costs GPU memory from then on. */
function recordingRenderer(drawnInto: Set<WebGLCubeRenderTarget>) {
  return {
    coordinateSystem: AFRAME.THREE.WebGLCoordinateSystem,
    xr: { enabled: false },
    getRenderTarget: () => null,
    getActiveCubeFace: () => 0,
    getActiveMipmapLevel: () => 0,
    setRenderTarget: (target: WebGLCubeRenderTarget | null) => void (target && drawnInto.add(target)),
    render: () => {},
  };
}

/** The stand-in scene with what `reflection` needs of a real one: the attribute makes and removes the component. */
async function reflectionScene() {
  const { scene, frame } = await entityScene('');
  const drawnInto = new Set<WebGLCubeRenderTarget>();
  const listening = new Set<unknown>();
  const { addEventListener } = scene;
  Object.assign(scene, {
    sceneEl: scene,
    components: {},
    initializingComponents: {},
    mixinEls: [],
    renderer: recordingRenderer(drawnInto),
    getAttribute: () => ({ optionalFeatures: ['light-estimation'] }),
    setAttribute(name: string, value: string) {
      new AFRAME.components[name]!.Component(scene, value);
    },
    removeAttribute(name: string) {
      const component = scene.components[name]!;
      component.pause();
      component.remove();
      delete scene.components[name];
    },
    addEventListener(type: string, fn: () => void) {
      if (/-vr$/.test(type)) listening.add(fn);
      addEventListener.call(scene, type, fn);
    },
    removeEventListener(type: string, fn: () => void) {
      listening.delete(fn);
      EventTarget.prototype.removeEventListener.call(scene, type, fn);
    },
  });
  scene.setAttribute('reflection', '');
  return { scene: scene as Scene, frame, drawnInto, listening };
}

it('reflection-default-environment: an idle card draws one environment, however often it switches', async () => {
  const example = await loadExample('reflection-default-environment');
  const { scene, frame, drawnInto, listening } = await reflectionScene();
  const card = cardStage(scene);
  dispose = card.dispose;
  await example.run!({ ...card.stage, AFRAME } as unknown as Stage);
  frame(20);
  const environment = (): Texture | null => scene.object3D.environment;
  const first = environment();
  const listeners = listening.size;
  expect(first).toBe([...drawnInto][0]!.texture);

  for (let round = 1; round <= 5; round++) {
    card.tick();
    frame(20);
    expect(environment(), `off, round ${round}`).toBeNull();
    card.tick();
    frame(20);
    expect(environment(), `on, round ${round}`).toBe(first);
  }
  expect(drawnInto.size).toBe(1);
  // The markup's own component keeps its pair; one more pair belongs to the component that is on now.
  expect(listening.size).toBeLessThanOrEqual(listeners * 2);
});

it('every example that takes reflection off the scene does it through reflectionSwitch', () => {
  const direct = exampleSources('aframe').filter(([, src]) => /removeAttribute\(\s*['"]reflection['"]/.test(stripComments(src)));
  expect(direct.map(([file]) => file)).toEqual([]);
});
