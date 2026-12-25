// @vitest-environment happy-dom
// Loops whose data changes while they run, on A-Frame's real animation component: each change starts a full range
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { cardStage, loadExample, sceneMarkup, stubCanvas } from './aframe-card-stage.ts';
import { AFRAME, entityScene, plainEntity } from './aframe-entities.ts';

let dispose = (): void => {};
beforeEach(stubCanvas);
afterEach(() => {
  dispose();
  dispose = () => {};
  vi.restoreAllMocks();
  delete window.__aframeHost;
  document.body.replaceChildren();
});

const FRAME = 20;
const span = (values: number[]): number => Math.max(...values) - Math.min(...values);

/** An example on a scene holding its box and an inert board; play() runs frames and returns the box's path. */
async function mounted(slug: string, preview: boolean) {
  const example = await loadExample(slug);
  const source = sceneMarkup(example).querySelector('#box')!;
  const box = plainEntity(source, (name) => ['id', 'position', 'rotation', 'animation'].includes(name));
  const { scene, frame } = await entityScene(`${box}<i id="board"></i>`);
  const card = cardStage(scene);
  dispose = card.dispose;
  const bar = preview ? null : document.createElement('div');
  await example.run!({ ...card.stage, preview, bar, AFRAME } as unknown as Stage);
  const { position, rotation } = scene.querySelector('#box')!.object3D;
  const play = (ms: number) => {
    const path = { y: [] as number[], turn: [] as number[] };
    for (let t = 0; t < ms; t += FRAME) {
      frame(FRAME);
      path.y.push(position.y);
      path.turn.push((rotation.y * 180) / Math.PI);
    }
    return path;
  };
  return { play, tick: card.tick, beat: card.timers[0]?.ms ?? 0, bar: bar! };
}

it('utils-style-parser keeps the box spinning at the parsed speed', async () => {
  const card = await mounted('utils-style-parser', true);
  // dur 3000, 5000 and the 2000 of a string without one, for as long as each stays up.
  for (const dur of [3000, 5000, 2000, 3000, 5000, 2000]) {
    expect(span(card.play(card.beat).turn)).toBeCloseTo((360 * (card.beat - FRAME)) / dur, 0);
    card.tick();
  }
});

it('basic-scene-animation-hover bobs over the full height after a slider moves', async () => {
  const full = await mounted('basic-scene-animation-hover', false);
  const [to, dur] = full.bar.querySelectorAll('input');
  const move = (input: HTMLInputElement, value: string): void => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  move(to!, '4');
  full.play(1900); // near the top
  move(dur!, '1000');
  const { y } = full.play(2000);
  expect(Math.min(...y)).toBeCloseTo(2, 1);
  expect(Math.max(...y)).toBeCloseTo(4, 1);
});
