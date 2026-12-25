// @vitest-environment happy-dom
// Phaser stage layouts: what each mode puts on the page, and that dispose takes it off again
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Phaser itself needs a real canvas context at import; the layouts only read these names.
vi.mock('phaser', () => ({
  WEBGL: 2,
  Game: class {},
  Scale: { NONE: 0, FIT: 3, CENTER_BOTH: 1 },
  Core: { Events: { READY: 'ready', DESTROY: 'destroy' } },
}));

const { createStage } = await import('../packages/phaser/shared/stage.ts');

let el: HTMLDivElement;

function mount(preview: boolean, fill: boolean): ReturnType<typeof createStage> {
  const ctx = { preview, signal: new AbortController().signal } as never;
  return createStage(el, ctx, { fill, height: 400, hint: 'Click the scene' });
}

beforeEach(() => {
  vi.stubGlobal('devicePixelRatio', 3);
  el = document.createElement('div');
  document.body.append(el);
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('phaser stage layouts', () => {
  it.each([true, false])('fill (preview %s): only the scene box, and say() writes nothing', (preview) => {
    const stage = mount(preview, true);
    stage.say('caption');
    expect([...el.children]).toEqual([stage.root]);
    expect(el.textContent).toBe('');
    expect(stage.bar).toBeNull();
    expect(stage.res).toBe(preview ? 1 : 2);
    expect(stage.root.style.touchAction).toBe(preview ? '' : 'none');
    expect(stage.config.scale).toMatchObject({ mode: 0, zoom: preview ? 1 : 0.5 });
  });

  it('card: a 200px scene with the caption over it, no hint or bar', () => {
    const stage = mount(true, false);
    stage.say('caption');
    expect(stage.root.style.height).toBe('200px');
    expect(stage.root.textContent).toBe('caption');
    expect(el.textContent).toBe('caption');
    expect(stage.bar).toBeNull();
    expect(stage.res).toBe(1);
    expect(stage.root.tabIndex).toBe(-1);
  });

  it('full view: scene, caption, hint, then the control bar', () => {
    const stage = mount(false, false);
    stage.say('caption');
    const column = [...el.firstElementChild!.children];
    expect(column[0]).toBe(stage.root);
    expect(column.slice(1, 3).map((n) => n.textContent)).toEqual(['caption', 'Click the scene']);
    expect(column[3]).toBe(stage.bar);
    expect(stage.root.style.height).toBe('400px');
    expect(stage.res).toBe(1);
    expect(stage.root.tabIndex).toBe(0);
    expect(stage.root.style.touchAction).toBe('');
    expect(stage.config.scale).toMatchObject({ mode: 3 });
  });

  it('gives a game sound only in the full view, and only when asked', () => {
    const audio = (preview: boolean, opts: object): unknown =>
      createStage(el, { preview, signal: new AbortController().signal }, { fill: true, ...opts }).config.audio;
    expect(audio(false, { sound: true })).toEqual({});
    expect(audio(true, { sound: true })).toEqual({ noAudio: true });
    expect(audio(false, {})).toEqual({ noAudio: true });
  });

  it.each([
    [true, true],
    [false, true],
    [true, false],
    [false, false],
  ])('dispose empties the mount element (preview %s, fill %s)', (preview, fill) => {
    const stage = mount(preview, fill);
    expect(el.childElementCount).toBe(1);
    stage.dispose();
    expect(el.childElementCount).toBe(0);
    expect(el.style.position).toBe('');
  });
});
