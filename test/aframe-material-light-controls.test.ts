// @vitest-environment happy-dom
// Every full-view control of the material and light examples changes something three.js draws from, on A-Frame's
// real components. Setting a component's data is not enough: A-Frame and three.js read some of it only once.
import type * as THREE from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stubCanvas } from './aframe-card-stage.ts';
import { drawn, drawnExample, settled } from './aframe-drawn.ts';
import { AFRAME } from './aframe-entities.ts';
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

/** The example's full view, disposed of after the test. */
async function fullView(slug: string) {
  const view = await drawnExample(slug);
  dispose = view.dispose;
  return view;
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
