// @vitest-environment happy-dom
// Chart.js stage release destroys each chart once, and a throwing destroy still removes the box
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];

const ctx = { preview: true, signal: new AbortController().signal } as never;

beforeEach(() => {
  calls.length = 0;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('chart-js stage', () => {
  it('release destroys each chart once, and a throwing destroy still removes the box', async () => {
    const { createStage } = await import('../packages/chart-js/shared/stage.ts');
    const el = document.createElement('div');
    const stage = createStage(el, ctx);
    const a = { destroy: vi.fn(() => void calls.push('a.destroy')) };
    const b = {
      destroy: vi.fn(() => {
        calls.push('b.destroy');
        throw new Error('destroy failed');
      }),
    };
    stage.release(a as never, b as never);
    stage.release(a as never, b as never);
    expect(calls).toEqual(['a.destroy', 'b.destroy']);
    expect(el.childElementCount).toBe(0);
  });
});
