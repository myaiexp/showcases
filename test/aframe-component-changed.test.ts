// @vitest-environment happy-dom
// The componentchanged example on A-Frame's real components: the moving box reports its position, and a colour change
// stays readable among the position events
import { afterEach, expect, it, vi } from 'vitest';
import { drawnExample } from './aframe-drawn.ts';
import { throttlesSettled } from './aframe-entities.ts';

let dispose = (): void => {};
afterEach(() => {
  dispose();
  dispose = () => {};
  delete window.__aframeHost;
  document.body.replaceChildren();
});

async function mounted(preview: boolean) {
  const view = await drawnExample('entity-componentchanged', { preview });
  dispose = view.dispose;
  const board = vi.spyOn(view.scene.querySelector('#board')!, 'setAttribute');
  /** Plays half a second of frames and waits for the events A-Frame held back. */
  const play = async (): Promise<void> => {
    for (let t = 0; t < 500; t += 20) view.frame(20);
    await throttlesSettled();
  };
  return { ...view, play, boardText: () => String(board.mock.lastCall?.[2]) };
}

it('a card reports the box at one new position after another', async () => {
  const { captions, play } = await mounted(true);
  for (let i = 0; i < 3; i++) await play();
  const moves = captions.filter((line) => line.startsWith('Entity has moved to '));
  expect(new Set(moves).size).toBeGreaterThanOrEqual(3);
});

it('the full view still shows the colour change after many more position events', async () => {
  const { bar, play, boardText } = await mounted(false);
  await play();
  bar.querySelector('button')!.click();
  for (let i = 0; i < 5; i++) await play();
  expect(boardText()).toContain('Entity has moved to ');
  expect(boardText()).toContain('componentchanged: material');
});
