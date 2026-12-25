// @vitest-environment happy-dom
// Every full-view control of the material and light examples changes something three.js draws from, on A-Frame's
// real components. Setting a component's data is not enough: A-Frame and three.js read some of it only once.
import type * as THREE from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import type { Entity } from '../packages/aframe/shared/types.ts';
import { cardStage, loadExample, sceneMarkup, stubCanvas } from './aframe-card-stage.ts';
import { AFRAME, entityScene } from './aframe-entities.ts';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

const T = AFRAME.THREE;

const SLUGS = exampleSources('aframe')
  .filter(([file, src]) => /^(material|light|fog-exclude-material)\b/.test(file) && /\b(slider|select|toggle)\(/.test(stripComments(src)))
  .map(([file]) => file.split('/')[0]!);

let dispose = (): void => {};
beforeEach(() => {
  // happy-dom reads no pixels back; the example only needs a src that is not empty.
  stubCanvas();
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA');
});
afterEach(() => {
  dispose();
  dispose = () => {};
  vi.restoreAllMocks();
  delete window.__aframeHost;
  document.body.replaceChildren();
});

/** Lets entities and textures load: A-Frame does both in promise callbacks. */
const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

/** An example's full view: its whole scene but the texts, which load fonts, with images that load at once. */
async function fullView(slug: string) {
  const example = await loadExample(slug);
  const { scene } = await entityScene('');
  scene.renderer = { shadowMap: {} } as never;
  for (const name of ['light', 'geometry', 'material', 'shadow', 'renderer']) {
    // The renderer system sets up a real WebGLRenderer; materials only ask it to mark a texture as sRGB.
    scene.systems[name] = name === 'renderer' ? { applyColorCorrection: () => {} } : new AFRAME.systems[name](scene);
  }
  scene.systems.material.loadTextureSource = (_: unknown, cb: (source: THREE.Source<unknown>) => void) =>
    void Promise.resolve(new T.Source({ width: 4, height: 4 })).then(cb);

  const root = sceneMarkup(example).querySelector('a-scene')!;
  root.querySelectorAll('a-text').forEach((el) => el.remove());
  // <a-assets> would wait for its images; a selector finds them without it.
  root.querySelectorAll('a-assets').forEach((el) => el.replaceWith(...el.childNodes));
  // As a browser parses markup: <a-cubemap> reads its images when it is connected, so they are in it by then.
  const parsed = document.createElement('div');
  parsed.innerHTML = root.innerHTML;
  scene.append(...parsed.childNodes);
  await vi.waitFor(() => {
    for (const el of scene.querySelectorAll<Entity>('*')) if (el.object3D) expect(el.hasLoaded).toBe(true);
  });

  const card = cardStage(scene);
  dispose = card.dispose;
  const bar = document.createElement('div');
  document.body.append(bar);
  await example.run!({ ...card.stage, preview: false, bar, AFRAME } as unknown as Stage);
  await settled();
  return { scene, bar };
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

/** Everything in the scene that a control of these examples may change, as text to compare. */
function drawn(root: THREE.Object3D): string {
  root.updateMatrixWorld();
  const objects: unknown[] = [];
  root.traverse((object) => {
    const { material } = object as Partial<THREE.Mesh>;
    const isLight = (object as THREE.Light).isLight;
    objects.push([
      object.matrixWorld.toArray(),
      material && [material].flat().map(materialState),
      isLight && lightState(object as THREE.Light),
    ]);
  });
  return JSON.stringify(objects);
}

type Control = HTMLInputElement | HTMLSelectElement;
const nameOf = (control: Control): string => control.closest('label')!.querySelector('.ctl-name')!.textContent!;

/** Moves a control to a value it does not have, as a reader would. */
function move(control: Control): void {
  if (control instanceof HTMLSelectElement) {
    control.selectedIndex = (control.selectedIndex + 1) % control.options.length;
    control.dispatchEvent(new Event('change'));
  } else if (control.type === 'checkbox') {
    control.click();
  } else {
    control.value = control.value === control.max ? control.min : control.max;
    control.dispatchEvent(new Event('input'));
  }
}

it.each(SLUGS)('%s: every control changes what is drawn', async (slug) => {
  const { scene, bar } = await fullView(slug);
  const controls = [...bar.querySelectorAll<Control>('input, select')];
  expect(controls).not.toHaveLength(0);
  const dead: string[] = [];
  // Each control stays where it was moved, so one that needs an earlier one on (refractionRatio, refract) has it.
  for (const control of controls) {
    const before = drawn(scene.object3D);
    move(control);
    await settled();
    if (drawn(scene.object3D) === before) dead.push(nameOf(control));
  }
  expect(dead).toEqual([]);
});

it('material-phong-properties: refract switches the environment between reflection and refraction, both ways', async () => {
  const { scene, bar } = await fullView('material-phong-properties');
  const material = (scene.querySelector('#knot')!.getObject3D('mesh') as THREE.Mesh).material as THREE.MeshPhongMaterial;
  const refract = [...bar.querySelectorAll<HTMLInputElement>('input')].find((input) => nameOf(input) === 'refract')!;
  expect(material.envMap!.mapping).toBe(T.CubeReflectionMapping);
  for (const mapping of [T.CubeRefractionMapping, T.CubeReflectionMapping, T.CubeRefractionMapping]) {
    const { version } = material;
    refract.click();
    await settled();
    expect(material.envMap!.mapping).toBe(mapping);
    expect(material.version, 'three.js picks the shader again').toBeGreaterThan(version);
  }
});
