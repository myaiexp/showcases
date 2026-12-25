// @vitest-environment happy-dom
// On/off examples on A-Frame's real components and light system: switching changes what the example says it changes
import { afterEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { attributeText } from '../packages/aframe/shared/dom.ts';
import { cardStage, loadExample, sceneMarkup } from './aframe-card-stage.ts';
import { AFRAME, entityScene, plainEntity } from './aframe-entities.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  vi.restoreAllMocks();
  delete window.__aframeHost;
  document.body.replaceChildren();
});

/** Lets entities added or removed by a click load or leave: A-Frame does both in promise callbacks. */
const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

/** An example's full view on `markup`; `light` gives the scene A-Frame's light system, as a real one has. */
async function fullView(slug: string, markup: (doc: Document) => string, { light = false } = {}) {
  const example = await loadExample(slug);
  example.setup?.(AFRAME, { preview: false });
  const { scene, frame } = await entityScene(markup(sceneMarkup(example)));
  if (light) scene.systems.light = new AFRAME.systems.light(scene);
  scene.dispatchEvent(new Event('loaded'));
  await settled();
  const card = cardStage(scene);
  dispose = card.dispose;
  const bar = document.createElement('div');
  document.body.append(bar);
  await example.run!({ ...card.stage, preview: false, bar, AFRAME } as unknown as Stage);
  await settled();
  const flip = async (): Promise<void> => {
    bar.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    await settled();
  };
  return { scene, frame, bar, flip };
}

it('debug-flush-to-dom: the position attribute follows the box with debug on, and only on flushToDOM() with it off', async () => {
  const { scene, frame, bar, flip } = await fullView('debug-flush-to-dom', (doc) =>
    plainEntity(doc.querySelector('#mover')!, (name) => name !== 'color'),
  );
  const box = scene.querySelector('#mover')!;
  /** Plays half a second; says whether the box moved, and the attribute's text and the live position afterwards. */
  const play = () => {
    const from = box.object3D.position.x;
    for (let t = 0; t < 500; t += 20) frame(20);
    expect(Math.abs(box.object3D.position.x - from), 'the box moves').toBeGreaterThan(0.05);
    return { dom: attributeText(box, 'position'), live: AFRAME.utils.coordinates.stringify(box.object3D.position) };
  };
  const start = attributeText(box, 'position');
  expect(play().dom).toBe(start);

  await flip();
  for (let i = 0; i < 2; i++) {
    const { dom, live } = play();
    expect(dom).toBe(live);
  }

  await flip();
  const left = attributeText(box, 'position');
  const { dom, live } = play();
  expect(dom).toBe(left);
  bar.querySelector('button')!.click();
  expect(attributeText(box, 'position')).toBe(live);
});

it("basic-scene-lighting: switching the guide's lights off brings the default lights back", async () => {
  const { scene, flip } = await fullView('basic-scene-lighting', () => '', { light: true });
  /** The types of the lights that light the scene, the defaults marked. */
  const lights = (): string[] =>
    [...scene.querySelectorAll('a-entity, a-light')]
      .filter((el) => el.getObject3D('light'))
      .map((el) => `${el.hasAttribute('data-aframe-default-light') ? 'default ' : ''}${el.getAttribute('light').type}`);
  const defaults = ['default ambient', 'default directional'];
  expect(lights()).toEqual(defaults);
  for (let round = 0; round < 2; round++) {
    await flip();
    expect(lights()).toEqual(['ambient', 'point']);
    await flip();
    expect(lights()).toEqual(defaults);
  }
});
