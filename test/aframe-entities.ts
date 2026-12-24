// Runs entities on the real A-Frame under happy-dom, in a stand-in scene that has no renderer
import AFRAME from '../packages/aframe/shared/boot.ts';
import type { Component, Entity, Scene } from '../packages/aframe/shared/types.ts';

export { AFRAME };

/** Resolves when every entity under `root` has loaded, the ones added meanwhile included. */
export async function entitiesLoaded(root: Element): Promise<void> {
  const waiting = (): boolean => [...root.querySelectorAll<Entity>('a-entity')].some((el) => !el.hasLoaded);
  for (let i = 0; waiting(); i++) {
    if (i === 100) throw new Error('an entity never loaded');
    // An entity loads in promise callbacks, after its children.
    await Promise.resolve();
  }
}

/**
 * Attaches `markup` to a playing scene and waits for its entities. A real `<a-scene>` needs WebGL, so a
 * plain element carries the parts of one that entities use; `frame(ms)` ticks the components as its
 * render loop would. Components that need a system (geometry, material, light) do not work here.
 */
export async function entityScene(markup: string) {
  const ticking = new Set<Component & { tick?(time: number, delta: number): void }>();
  const scene = document.createElement('div') as unknown as Scene;
  Object.assign(scene, {
    isScene: true,
    isPlaying: true,
    hasLoaded: true,
    systems: {},
    emit: () => {},
    addBehavior: (c: Component) => void ticking.add(c),
    removeBehavior: (c: Component) => void ticking.delete(c),
  });
  scene.innerHTML = markup;
  document.body.append(scene);
  await entitiesLoaded(scene);
  let time = 0;
  return {
    scene,
    frame(ms: number): void {
      time += ms;
      for (const component of [...ticking]) component.tick?.(time, ms);
    },
  };
}
