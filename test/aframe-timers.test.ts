// @vitest-environment happy-dom
// A-Frame emits the last of a burst of componentchanged events from a timer, which must not outlive the test file
import { expect, it } from 'vitest';
import { entityScene, throttlesSettled } from './aframe-entities.ts';

it('throttlesSettled() waits for the held-back componentchanged event', async () => {
  const { scene } = await entityScene('<a-entity id="lamp" visible="true"></a-entity>');
  const el = scene.querySelector('#lamp')!;
  let changes = 0;
  el.addEventListener('componentchanged', () => void changes++);
  for (const x of [1, 2, 3]) el.setAttribute('position', `${x} 0 0`);
  const during = changes;
  await throttlesSettled();
  expect(changes).toBe(during + 1);
});
