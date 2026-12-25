// @vitest-environment happy-dom
// The function-values card refreshes only its own ScrollTriggers: a page-wide refresh restarts other cards' scrubs
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import mount from '../packages/gsap/examples/st-mistakes-function-values/main.ts';
import type { MountContext } from '../src/types.ts';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it('resizing its boxes refreshes its two triggers and nobody else’s', async () => {
  const other = document.createElement('div');
  const card = document.createElement('div');
  document.body.append(other, card);
  gsap.registerPlugin(ScrollTrigger);
  const neighbour = vi.fn();
  const trigger = ScrollTrigger.create({ scroller: other, trigger: other, start: 0, end: 100, onRefresh: neighbour });
  const cleanup = await mount(card, { preview: true, signal: new AbortController().signal } as MountContext);
  await vi.advanceTimersByTimeAsync(1000);
  const own = ScrollTrigger.getAll().filter((t) => t !== trigger);
  expect(own).toHaveLength(2);
  const refreshed = own.map((t) => vi.spyOn(t, 'refresh'));
  neighbour.mockClear();

  await vi.advanceTimersByTimeAsync(3500);
  expect(card.querySelector('.scroller')!.classList.contains('big')).toBe(true);
  for (const refresh of refreshed) expect(refresh).toHaveBeenCalled();
  expect(neighbour).not.toHaveBeenCalled();

  if (typeof cleanup === 'function') cleanup();
  trigger.kill();
});
