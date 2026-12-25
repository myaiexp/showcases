// Tone.js showcase cards: at a loop wrap the piece resets before the new pass's first cues fire
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { renderPreview } from '../packages/tone-js/shared/replay.ts';

vi.mock('../packages/tone-js/shared/render.ts', () => ({
  renderOffline: async (callback: () => Promise<void>, seconds: number) => {
    await callback();
    return { channels: [new Float32Array(seconds * 100)], sampleRate: 100 };
  },
}));
vi.mock('../packages/tone-js/shared/dispose.ts', () => ({ disposeAll: () => {} }));

let now = 0;
beforeEach(() => {
  now = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});
afterEach(() => vi.restoreAllMocks());

async function replayOf(log: string[]) {
  const replay = await renderPreview({
    seconds: 2,
    signal: new AbortController().signal,
    build: () => ({}),
    perform: (_g, show) => {
      show(0, () => log.push('first'));
      show(1.9, () => log.push('last'));
    },
    onLoop: () => log.push('reset'),
  });
  return replay!;
}

test('a wrap finishes the old pass, resets, then fires the new pass’s opening cues', async () => {
  const log: string[] = [];
  const replay = await replayOf(log);
  replay.tick();
  expect(log).toEqual(['first']);
  now = 2010;
  replay.tick();
  expect(log).toEqual(['first', 'last', 'reset', 'first']);
});

test('a tab that slept through several passes resets once', async () => {
  const log: string[] = [];
  const replay = await replayOf(log);
  now = 7000;
  expect(replay.tick()).toBeCloseTo(1);
  expect(log).toEqual(['first', 'last', 'reset', 'first']);
});
