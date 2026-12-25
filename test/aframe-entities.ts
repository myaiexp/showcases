// Runs entities on the real A-Frame under happy-dom, in a stand-in scene that has no renderer
import { afterAll } from 'vitest';
import AFRAME from '../packages/aframe/shared/boot.ts';
import { attributeText } from '../packages/aframe/shared/dom.ts';
import type { Component, Entity, Scene } from '../packages/aframe/shared/types.ts';

export { AFRAME };

/** How long A-Frame's component.js holds back the last componentchanged event of a burst. */
const THROTTLE_MS = 200;
const realTimeout = globalThis.setTimeout;

/** Resolves once every componentchanged event held back so far has been emitted. */
export const throttlesSettled = (): Promise<void> => new Promise((resolve) => void realTimeout(resolve, THROTTLE_MS + 10));

// Every file that runs the real engine imports this one. A held-back event that fires after vitest has
// removed happy-dom's globals throws "parameter 1 is not of type 'Event'" and fails the run.
afterAll(throttlesSettled);

/** Resolves when every entity under `root` has loaded, the ones added meanwhile included. */
export async function entitiesLoaded(root: Element): Promise<void> {
  const waiting = (): boolean => [...root.querySelectorAll<Entity>('a-entity')].some((el) => !el.hasLoaded);
  for (let i = 0; waiting(); i++) {
    if (i === 100) throw new Error('an entity never loaded');
    // An entity loads in promise callbacks, after its children.
    await Promise.resolve();
  }
}

/** The attributes of `el` that `keep` accepts, on a plain `<a-entity>`: a mesh needs the systems of a real scene. */
export function plainEntity(el: Element, keep: (name: string) => boolean): string {
  const plain = document.createElement('div');
  for (const name of el.getAttributeNames()) if (keep(name)) plain.setAttribute(name, attributeText(el, name)!);
  return plain.outerHTML.replace(/^<div/, '<a-entity').replace(/div>$/, 'a-entity>');
}

/**
 * Attaches `markup` to a playing scene and waits for its entities. A real `<a-scene>` needs WebGL, so a
 * plain element carries the parts of one that entities use; `frame(ms)` ticks the components, updates
 * the world matrices and tocks, as its render loop would. Its `debug` attribute works as a real scene's does.
 * Components that need a system (geometry, material, light) do not work here unless a test adds it to `scene.systems`.
 */
export async function entityScene(markup: string) {
  type Handler = (time: number, delta: number) => void;
  const ticking = new Set<Component & { tick?: Handler; tock?: Handler }>();
  const object3D = new AFRAME.THREE.Scene();
  const scene = document.createElement('div') as unknown as Scene;
  Object.assign(scene, {
    isScene: true,
    isPlaying: true,
    hasLoaded: true,
    systems: {},
    object3D,
    add: (el: Entity) => void object3D.add(el.object3D),
    remove: (el: Entity) => void object3D.remove(el.object3D),
    emit: () => {},
    // An entity asks its scene for this component's data, which is true for a bare `debug`.
    getAttribute: (name: string) => (name === 'debug' && attributeText(scene, name) === '' ? true : attributeText(scene, name)),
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
      object3D.updateMatrixWorld();
      for (const component of [...ticking]) component.tock?.(time, ms);
    },
  };
}
