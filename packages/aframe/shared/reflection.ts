// Switches the scene's reflection component without leaking GPU memory
import type { WebGLCubeRenderTarget } from 'three';
import type { Scene } from './types.ts';

/**
 * Returns a function that sets `reflection` to `value` on the scene, or removes it.
 *
 * Each init of the component (components/scene/reflection.js) makes a cube target and adds enter-vr and
 * exit-vr listeners, and its remove() leaves all of them. Disposing the target is not enough: three.js also
 * keeps a prefiltered copy of its texture, and for a target a CubeCamera has drawn (pmremVersion above 0) it
 * never listens for the texture's dispose event (WebGLEnvironments.js getPMREM). So every later component
 * draws into the first one's target, whose prefiltered copy three.js then updates in place.
 */
export function reflectionSwitch(scene: Scene, value: string): (on: boolean) => void {
  let kept: WebGLCubeRenderTarget | undefined = scene.components.reflection?.cubeRenderTarget;
  let added: Parameters<Scene['addEventListener']>[] = [];

  const attach = (): void => {
    // The component's listeners are anonymous, so they are noted as init adds them.
    const { addEventListener } = scene;
    scene.addEventListener = (...args) => {
      added.push(args);
      addEventListener.apply(scene, args);
    };
    try {
      scene.setAttribute('reflection', value);
    } finally {
      scene.addEventListener = addEventListener;
    }
    const component = scene.components.reflection!;
    kept ??= component.cubeRenderTarget as WebGLCubeRenderTarget;
    // The target init made has not been drawn into, so it holds no GPU memory.
    component.cubeRenderTarget = kept;
    component.cubeCamera.renderTarget = kept;
    scene.object3D.environment = kept.texture;
  };

  return (on) => {
    if (on === 'reflection' in scene.components) return;
    if (on) return attach();
    scene.removeAttribute('reflection');
    for (const [type, listener] of added) scene.removeEventListener(type, listener);
    added = [];
  };
}
