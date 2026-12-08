// @vitest-environment happy-dom
// Babylon stage disposes once, and a throwing scene.dispose still frees the engine
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
const log = (name: string) => vi.fn(() => void calls.push(name));

vi.mock('@babylonjs/core', () => ({
  Engine: class {
    resize = vi.fn();
    runRenderLoop = vi.fn();
    stopRenderLoop = log('engine.stopRenderLoop');
    dispose = log('engine.dispose');
  },
  Scene: class {
    dispose = vi.fn(() => {
      calls.push('scene.dispose');
      throw new Error('scene.dispose failed');
    });
  },
}));

const ctx = { preview: true, signal: new AbortController().signal } as never;

beforeEach(() => {
  calls.length = 0;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = log('observer.disconnect');
    },
  );
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('babylon-js stage', () => {
  it('disposes once, and a throwing scene.dispose still frees the engine and canvas', async () => {
    const { createStage } = await import('../packages/babylon-js/shared/stage.ts');
    const el = document.createElement('div');
    const stage = createStage(el, ctx);
    stage.dispose();
    stage.dispose();
    expect(calls.filter((c) => c === 'engine.dispose')).toHaveLength(1);
    expect(calls.filter((c) => c === 'scene.dispose')).toHaveLength(1);
    expect(el.querySelector('canvas')).toBeNull();
  });
});
