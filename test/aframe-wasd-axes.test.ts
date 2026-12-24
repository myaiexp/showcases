// @vitest-environment happy-dom
// The wasd-controls-axes card, driven through A-Frame's own wasd-controls: the box's path, with and without lost keys
import { afterEach, describe, expect, it } from 'vitest';
import { attributeText } from '../packages/aframe/shared/dom.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';
import { entityScene } from './aframe-entities.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
  document.body.replaceChildren();
});

/** The card on a scene holding its box; run() plays it at `fps` and returns where the box went. */
async function mounted(fps: number) {
  const example = await loadExample('wasd-controls-axes');
  // The box's own attributes, on a plain entity: a mesh needs the geometry system of a real scene.
  const markup = new DOMParser().parseFromString(example.scene as string, 'text/html');
  const box = markup.querySelector('#mover')!;
  const { scene, frame } = await entityScene(
    `<a-entity id="mover" wasd-controls="${attributeText(box, 'wasd-controls')}" position="${attributeText(box, 'position')}"></a-entity>`,
  );
  const card = cardStage(scene);
  dispose = card.dispose;
  await example.run!(card.stage);
  // The caption's timer comes first; the keys' timer is the last one.
  const beat = card.timers.at(-1)!.ms;
  const { position } = scene.querySelector('#mover')!.object3D;
  let now = 0;
  let nextBeat = beat;
  const step = (ms: number): void => {
    now += ms;
    for (; nextBeat <= now; nextBeat += beat) card.tick();
    frame(ms);
  };
  return {
    step,
    run(seconds: number) {
      const path: { y: number; z: number }[] = [];
      for (let i = 0; i < seconds * fps; i++) {
        step(1000 / fps);
        path.push({ y: position.y, z: position.z });
      }
      return path;
    },
  };
}

/** The 1 m box stands clear of the ground at y 0, under the top of the view, and between the camera and the ground's far edge. */
function expectInView(path: { y: number; z: number }[]): void {
  const ys = path.map((p) => p.y);
  const zs = path.map((p) => p.z);
  expect(Math.min(...ys)).toBeGreaterThan(0.5);
  expect(Math.max(...ys)).toBeLessThan(4.5);
  expect(Math.min(...zs)).toBeGreaterThan(-8);
  expect(Math.max(...zs)).toBeLessThan(-3);
}

/** The box still goes round: it covers a good part of both axes. */
function expectMoving(path: { y: number; z: number }[]): void {
  const span = (v: number[]): number => Math.max(...v) - Math.min(...v);
  expect(span(path.map((p) => p.y))).toBeGreaterThan(1);
  expect(span(path.map((p) => p.z))).toBeGreaterThan(1);
}

describe.each([60, 30, 20, 10])('wasd-controls-axes at %i fps', (fps) => {
  it('moves along both axes and stays in view', async () => {
    const path = (await mounted(fps)).run(30);
    expectInView(path);
    expectMoving(path);
  });

  it('comes back after A-Frame forgets the held key, whichever leg it is on', async () => {
    const card = await mounted(fps);
    // 0.37 s apart, so the losses fall at different points of the round.
    for (let i = 0; i < 60; i++) {
      expectInView(card.run(0.37));
      // The page is hidden and shown again (wasd-controls.js onBlur, onFocus); its next frame is a long one.
      window.dispatchEvent(new Event('blur'));
      window.dispatchEvent(new Event('focus'));
      if (i % 2) card.step(500);
    }
    const after = card.run(10);
    expectInView(after);
    expectMoving(after);
  });
});
