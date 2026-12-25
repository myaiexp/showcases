// @vitest-environment happy-dom
// Tests the A-Frame gallery's pretend keyboard: which key events a card's holdKey sends, and when
import { afterEach, beforeEach, expect, it } from 'vitest';
import { holdKey } from '../packages/aframe/shared/card.ts';
import { cardStage } from './aframe-card-stage.ts';

let sent: string[] = [];
const record = (e: Event): void => void sent.push(`${e.type} ${(e as KeyboardEvent).code}`);
beforeEach(() => {
  sent = [];
  window.addEventListener('keydown', record);
  window.addEventListener('keyup', record);
});
afterEach(() => {
  window.removeEventListener('keydown', record);
  window.removeEventListener('keyup', record);
});

/** What `step` sent. */
function sentBy(step: () => void): string[] {
  sent = [];
  step();
  return sent;
}

it('presses the first key at once and sends it again on every beat', () => {
  const card = cardStage(document.createElement('div'));
  expect(sentBy(() => holdKey(card.stage, 'KeyW', (held) => held, { ms: 100 }))).toEqual(['keydown KeyW']);
  expect(card.timers.map((t) => t.ms)).toEqual([100]);
  expect(sentBy(card.tick)).toEqual(['keydown KeyW']);
  expect(sentBy(card.tick)).toEqual(['keydown KeyW']);
});

it('releases the held key before pressing the one pick returns, and tells pick which key is down', () => {
  const card = cardStage(document.createElement('div'));
  const asked: string[] = [];
  holdKey<'KeyW' | 'KeyS'>(
    card.stage,
    'KeyW',
    (held) => {
      asked.push(held);
      return held === 'KeyW' ? 'KeyS' : 'KeyW';
    },
    { ms: 50 },
  );
  expect(sentBy(card.tick)).toEqual(['keyup KeyW', 'keydown KeyS']);
  expect(sentBy(card.tick)).toEqual(['keyup KeyS', 'keydown KeyW']);
  expect(asked).toEqual(['KeyW', 'KeyS']);
});
