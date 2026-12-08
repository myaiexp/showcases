// @vitest-environment happy-dom
// Spark stage disposes once, and a throwing spark.dispose still frees the renderer
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
const log = (name: string) => vi.fn(() => void calls.push(name));

vi.mock('three', async (importActual) => {
  const actual = await importActual<typeof import('three')>();
  class WebGLRenderer {
    setPixelRatio = vi.fn();
    setClearColor = vi.fn();
    setSize = vi.fn();
    setAnimationLoop = log('renderer.setAnimationLoop');
    dispose = log('renderer.dispose');
    forceContextLoss = log('renderer.forceContextLoss');
  }
  return { ...actual, WebGLRenderer };
});

vi.mock('@sparkjsdev/spark', async () => {
  const { Object3D } = await vi.importActual<typeof import('three')>('three');
  class SparkRenderer extends Object3D {
    override dispose = vi.fn(() => {
      calls.push('spark.dispose');
      throw new Error('spark.dispose failed');
    });
  }
  class SplatMesh extends Object3D {}
  return { SparkRenderer, SplatMesh };
});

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

describe('spark stage', () => {
  it('disposes once, and a throwing spark.dispose still frees the renderer and canvas', async () => {
    const { createStage } = await import('../packages/spark/shared/stage.ts');
    const el = document.createElement('div');
    const stage = createStage(el, ctx, { orbit: false });
    stage.dispose();
    stage.dispose();
    expect(calls.filter((c) => c === 'spark.dispose')).toHaveLength(1);
    expect(calls.filter((c) => c === 'renderer.forceContextLoss')).toHaveLength(1);
    expect(el.querySelector('canvas')).toBeNull();
  });
});
