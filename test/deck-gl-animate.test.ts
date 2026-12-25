// deck.gl's animate() counts from 0, though the browser's frame may have begun before the call
import { afterEach, expect, it, vi } from 'vitest';

vi.mock('@luma.gl/core', () => ({ luma: {} }));
vi.mock('@luma.gl/webgl', () => ({ webgl2Adapter: {} }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('never passes a negative time, which an example would use as an index', async () => {
  const { animate } = await import('../packages/deck-gl/shared/stage.ts');
  let queued: FrameRequestCallback | undefined;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    queued = cb;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(performance, 'now').mockReturnValue(1000);
  const seen: number[] = [];
  const stop = animate((t) => seen.push(t));
  queued!(990);
  queued!(2000);
  stop();
  expect(seen).toEqual([0, 1]);
});
