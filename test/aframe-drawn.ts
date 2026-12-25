// Runs whole A-Frame examples on the real components without a renderer, and reads what three.js would draw from
import type * as THREE from 'three';
import { expect, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import type { Entity } from '../packages/aframe/shared/types.ts';
import { cardStage, loadExample, sceneMarkup } from './aframe-card-stage.ts';
import { AFRAME, entityScene } from './aframe-entities.ts';

const T = AFRAME.THREE;
const registered = new Set<string>();

/** Lets entities and textures load: A-Frame does both in promise callbacks. */
export const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

/**
 * An example on `entityScene()` with the systems meshes and lights need and images that load at once: its whole
 * scene but the texts, which load fonts. `<a-text>` is left out, and an entity with a `text` (a board) becomes a
 * plain element of the same id. The full view's controls are in `bar`; a card has none and runs on `tick()`.
 */
export async function drawnExample(slug: string, { preview = false } = {}) {
  const example = await loadExample(slug);
  // A component name can be registered once per page, and a test may mount one example as a card and in full.
  if (!registered.has(slug)) example.setup?.(AFRAME, { preview });
  registered.add(slug);
  const { scene, frame } = await entityScene('');
  scene.renderer = { shadowMap: {} } as never;
  for (const name of ['light', 'geometry', 'material', 'shadow', 'renderer']) {
    // The renderer system sets up a real WebGLRenderer; materials only ask it to mark a texture as sRGB.
    scene.systems[name] = name === 'renderer' ? { applyColorCorrection: () => {} } : new AFRAME.systems[name](scene);
  }
  scene.systems.material.loadTextureSource = (_: unknown, cb: (source: THREE.Source<unknown>) => void) =>
    void Promise.resolve(new T.Source({ width: 4, height: 4 })).then(cb);

  const root = sceneMarkup(example).querySelector('a-scene')!;
  root.querySelectorAll('a-text').forEach((el) => el.remove());
  root.querySelectorAll('[text]').forEach((el) => el.replaceWith(Object.assign(document.createElement('div'), { id: el.id })));
  // <a-assets> would wait for its images; a selector finds them without it.
  root.querySelectorAll('a-assets').forEach((el) => el.replaceWith(...el.childNodes));
  // As a browser parses markup: <a-cubemap> reads its images when it is connected, so they are in it by then.
  const parsed = document.createElement('div');
  parsed.innerHTML = root.innerHTML;
  scene.append(...parsed.childNodes);
  await vi.waitFor(() => {
    for (const el of scene.querySelectorAll<Entity>('*')) if (el.object3D) expect(el.hasLoaded).toBe(true);
  });

  const { stage, tick, dispose } = cardStage(scene);
  const captions: string[] = [];
  const bar = document.createElement('div');
  if (!preview) document.body.append(bar);
  await example.run!({ ...stage, preview, bar: preview ? null : bar, AFRAME, caption: (text: string) => void captions.push(text) } as unknown as Stage);
  await settled();
  return { scene, bar, frame, tick, captions, dispose };
}

const REFRACTIONS: THREE.AnyMapping[] = [T.CubeRefractionMapping, T.EquirectangularRefractionMapping];

function textureState(texture: THREE.Texture) {
  const { mapping, magFilter, minFilter, wrapS, wrapT, repeat, offset } = texture;
  return { mapping, magFilter, minFilter, wrapS, wrapT, repeat: repeat.toArray(), offset: offset.toArray() };
}

/** What the shader is given: every plain value, colour, vector and texture of the material. */
function materialState(material: THREE.Material): Record<string, unknown> {
  const state: Record<string, unknown> = {};
  for (const [key, value] of Object.entries({ ...material, envMap: (material as THREE.MeshPhongMaterial).envMap })) {
    if (value instanceof T.Texture) state[key] = textureState(value);
    else if (value instanceof T.Color) state[key] = value.getHex();
    // A vec2 is a Vector2 until A-Frame replaces it with its parsed { x, y }.
    else if (value && typeof value === 'object') 'x' in value && (state[key] = [value.x, value.y]);
    else state[key] = value;
  }
  // Bookkeeping, which changes whether or not the picture does.
  for (const key of ['uuid', 'id', 'version', '_envMap']) delete state[key];
  // The shader has a refraction ratio only in refraction mode, which three.js takes from the texture's mapping.
  const { envMap } = material as THREE.MeshPhongMaterial;
  if (!envMap || !REFRACTIONS.includes(envMap.mapping)) delete state.refractionRatio;
  return state;
}

function lightState(light: THREE.Light): Record<string, unknown> {
  const { color, intensity, distance, decay, angle, penumbra, castShadow, shadow, target } = light as THREE.SpotLight;
  const state = { color: color.getHex(), intensity, distance, decay, angle, penumbra, target: target?.matrixWorld.toArray() };
  if (!castShadow) return state;
  // As WebGLShadowMap does on every render: it allocates a map only when there is none.
  shadow.map ??= new T.WebGLRenderTarget(shadow.mapSize.x, shadow.mapSize.y);
  const { bias, radius, map, camera } = shadow;
  return { ...state, shadow: { bias, radius, map: [map!.width, map!.height], camera: camera.projectionMatrix.toArray() } };
}

/** Everything in the scene that a control or a step may change, as text to compare. */
export function drawn(root: THREE.Object3D): string {
  root.updateMatrixWorld();
  const objects: unknown[] = [];
  root.traverse((object) => {
    const { material, geometry } = object as Partial<THREE.Mesh>;
    const isLight = (object as THREE.Light).isLight;
    objects.push([
      object.visible,
      object.matrixWorld.toArray(),
      geometry && [geometry.type, (geometry as THREE.BoxGeometry).parameters],
      material && [material].flat().map(materialState),
      isLight && lightState(object as THREE.Light),
    ]);
  });
  return JSON.stringify(objects);
}
