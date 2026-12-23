// @vitest-environment happy-dom
// The A-Frame iframe host: the handshake, aborts during mount, teardown, and errors that stop the scene
import { Window as FrameWindow } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Example, Stage } from '../packages/aframe/shared/frame.ts';
import { mountFrame } from '../packages/aframe/shared/host.ts';
import { OfflineError } from '../packages/aframe/shared/net.ts';
import type { AFrame, Scene } from '../packages/aframe/shared/types.ts';

vi.mock('../packages/aframe/shared/fonts.ts', () => ({ cdnFonts: () => Promise.resolve(new Map()) }));

const SCENE = '<a-scene><a-box id="box"></a-box></a-scene>';
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0);

/** What the fake A-Frame and its scene were told to do. */
function fakeEngine() {
  const setAnimationLoop = vi.fn();
  const forceContextLoss = vi.fn();
  const close = vi.fn(() => Promise.resolve());
  const AFRAME = { THREE: { DefaultLoadingManager: { setURLModifier: vi.fn() } } } as unknown as AFrame;
  return { AFRAME, setAnimationLoop, forceContextLoss, close };
}

let frames: FrameWindow[] = [];
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers();
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  // happy-dom would try to load the iframe's page. A plain element with a window of its own stands
  // in for it: another realm's document, as in a browser, that never loads until the test says so.
  const create = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    if (tag !== 'iframe') return create(tag);
    const win = new FrameWindow({ url: 'https://gallery.test/frame.html' });
    // Its own timers would be real ones; the faked ones let a test step through every() and count leaks.
    Object.assign(win, { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval });
    frames.push(win);
    return Object.assign(create('div'), { contentWindow: win, contentDocument: win.document });
  }) as typeof document.createElement);
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.replaceChildren();
  await Promise.all(frames.splice(0).map((win) => win.happyDOM.close()));
});

/** Starts a mount and offers each later step of it, so a test can stop at any point. */
function startMount(example: Partial<Example> = {}, { preview = false, boot }: { preview?: boolean; boot?: () => Promise<AFrame> } = {}) {
  const el = document.createElement('div');
  document.body.append(el);
  const abort = new AbortController();
  const engine = fakeEngine();
  const mounted = mountFrame(el, { preview, signal: abort.signal } as Parameters<typeof mountFrame>[1], 'https://gallery.test/main.ts', 300);
  const settled = vi.fn();
  mounted.then(settled, settled);
  const win = frames.at(-1)! as unknown as Window;
  const steps = {
    /** The iframe's page has loaded. */
    async load() {
      el.querySelector('.afs-view > div')!.dispatchEvent(new Event('load'));
      await settle();
    },
    /** The example's module has run in the iframe and hands itself over. */
    async handshake() {
      win.__aframeHost!.start({ example: { scene: SCENE, ...example }, boot: boot ?? (() => Promise.resolve(engine.AFRAME)) });
      await settle();
    },
    /** A-Frame has built the renderer and says the scene is ready. */
    async sceneLoaded() {
      const scene = win.document.querySelector('a-scene') as unknown as Scene;
      const { setAnimationLoop, forceContextLoss, close } = engine;
      Object.assign(scene, { renderer: { setAnimationLoop, forceContextLoss }, audioListener: { context: { close } } });
      scene.dispatchEvent(new (win as unknown as { Event: typeof Event }).Event('loaded'));
      await settle();
    },
  };
  return { el, abort, engine, mounted, settled, win, ...steps };
}

/** A mount taken all the way, with the stage its run() got. */
async function mountAll(example: Partial<Example> = {}, opts?: { preview?: boolean }) {
  let stage!: Stage;
  const m = startMount(
    {
      ...example,
      run: (s) => {
        stage = s;
        return example.run?.(s);
      },
    },
    opts,
  );
  await m.load();
  await m.handshake();
  await m.sceneLoaded();
  return { ...m, stage, cleanup: await m.mounted };
}

describe('mounting', () => {
  it('runs setup before the markup is attached, and run once the scene has loaded', async () => {
    const order: string[] = [];
    const m = startMount({
      setup: () => void order.push(`setup, scene: ${!!m.win.document.querySelector('a-scene')}`),
      run: (stage) => void order.push(`run, box: ${!!stage.scene.querySelector('#box')}`),
    });
    await m.load();
    await m.handshake();
    expect(order).toEqual(['setup, scene: false']);
    expect(m.settled).not.toHaveBeenCalled();
    await m.sceneLoaded();
    expect(order).toEqual(['setup, scene: false', 'run, box: true']);
    await expect(m.mounted).resolves.toBeTypeOf('function');
  });

  it("guards the iframe's requests before the example's module runs", async () => {
    const m = startMount();
    await m.load();
    await expect(m.win.fetch('https://unpkg.com/a.js')).rejects.toThrow(OfflineError);
  });

  it("gives a card's scene the card defaults, keeping the example's own", async () => {
    const { win, el } = await mountAll({ scene: '<a-scene loading-screen="dotsColor: red"></a-scene>' }, { preview: true });
    const scene = win.document.querySelector('a-scene')!;
    expect(scene.getAttribute('xr-mode-ui')).toBe('enabled: false');
    expect(scene.getAttribute('loading-screen')).toBe('dotsColor: red');
    expect(el.querySelector('.afs-bar')).toBeNull();
  });

  it("rejects with the module's own error, leaving nothing behind", async () => {
    const m = startMount();
    await m.load();
    const err = new Error('main.ts does not parse');
    Object.assign(m.win, { __aframeImportError: err });
    m.win.dispatchEvent(new (m.win as unknown as { Event: typeof Event }).Event('aframe-import-error'));
    await expect(m.mounted).rejects.toBe(err);
    expect(m.el.childElementCount).toBe(0);
  });

  it('rejects markup without a scene, leaving nothing behind', async () => {
    const m = startMount({ scene: '<p>no scene</p>' });
    await m.load();
    await m.handshake();
    await expect(m.mounted).rejects.toThrow('no <a-scene>');
    expect(m.el.childElementCount).toBe(0);
  });
});

describe('aborting during mount', () => {
  type Started = ReturnType<typeof startMount>;
  const never = (): Promise<never> => new Promise(() => {});
  const stops: [string, () => Started, (m: Started) => Promise<void>][] = [
    ['before the iframe loads', () => startMount(), async () => {}],
    ['before the handshake', () => startMount(), (m) => m.load()],
    ['while A-Frame loads', () => startMount({}, { boot: never }), async (m) => (await m.load(), m.handshake())],
    ['during setup', () => startMount({ setup: never }), async (m) => (await m.load(), m.handshake())],
    ['before the scene has loaded', () => startMount(), async (m) => (await m.load(), m.handshake())],
  ];

  it.each(stops)('%s: rejects with AbortError and leaves nothing behind', async (_when, start, advance) => {
    const m = start();
    await advance(m);
    expect(m.settled).not.toHaveBeenCalled();
    m.abort.abort();
    await expect(m.mounted).rejects.toMatchObject({ name: 'AbortError' });
    expect(m.el.childElementCount).toBe(0);
  });

  it('during run: also stops the scene and what run had started', async () => {
    const dispose = vi.fn();
    const tick = vi.fn();
    const m = startMount({
      run: (stage) => {
        stage.onDispose(dispose);
        stage.every(100, tick);
        return never();
      },
    });
    await m.load();
    await m.handshake();
    await m.sceneLoaded();
    m.abort.abort();
    await expect(m.mounted).rejects.toMatchObject({ name: 'AbortError' });
    expect(dispose).toHaveBeenCalledOnce();
    expect(m.engine.setAnimationLoop).toHaveBeenCalledWith(null);
    expect(m.engine.forceContextLoss).toHaveBeenCalledOnce();
    expect(m.el.childElementCount).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(500);
    expect(tick).not.toHaveBeenCalled();
  });
});

describe('teardown', () => {
  it('stops the loop and the audio, frees the context and removes everything, once', async () => {
    const dispose = vi.fn();
    const { el, engine, cleanup, abort } = await mountAll({
      run: (stage) => {
        stage.onDispose(dispose);
        stage.readout()!.textContent = 'x = 1';
      },
    });
    expect(el.querySelector('.afs-readout')).not.toBeNull();
    cleanup();
    cleanup();
    abort.abort();
    expect(engine.setAnimationLoop.mock.calls).toEqual([[null]]);
    expect(engine.close).toHaveBeenCalledOnce();
    expect(engine.forceContextLoss).toHaveBeenCalledOnce();
    expect(dispose).toHaveBeenCalledOnce();
    expect(el.childElementCount).toBe(0);
  });

  it('runs when the signal aborts after the mount', async () => {
    const { el, engine, abort } = await mountAll();
    abort.abort();
    expect(engine.forceContextLoss).toHaveBeenCalledOnce();
    expect(el.childElementCount).toBe(0);
  });

  it('carries on past a teardown that throws', async () => {
    const later = vi.fn();
    const { el, engine, cleanup } = await mountAll({
      run: (stage) => {
        stage.onDispose(() => {
          throw new Error('bad teardown');
        });
        stage.onDispose(later);
      },
    });
    expect(cleanup).not.toThrow();
    expect(errors).toHaveBeenCalledWith('aframe stage: a teardown failed', expect.objectContaining({ message: 'bad teardown' }));
    expect(later).toHaveBeenCalledOnce();
    expect(engine.forceContextLoss).toHaveBeenCalledOnce();
    expect(el.childElementCount).toBe(0);
  });

  it('removes the iframe even when stopping the scene throws', async () => {
    const { el, engine, cleanup } = await mountAll();
    engine.setAnimationLoop.mockImplementation(() => {
      throw new Error('context already lost');
    });
    expect(cleanup).not.toThrow();
    expect(el.childElementCount).toBe(0);
  });
});

describe('errors after the scene has started', () => {
  it('counts every() ticks from 1, and a throw in one stops the loop and shows why', async () => {
    const seen: number[] = [];
    const { el, engine, cleanup } = await mountAll({
      run: (stage) =>
        stage.every(100, (i) => {
          seen.push(i);
          if (i === 3) throw new Error('tick 3 broke');
        }),
    });
    await vi.advanceTimersByTimeAsync(250);
    expect(engine.setAnimationLoop).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(750);
    expect(seen).toEqual([1, 2, 3]);
    expect(engine.setAnimationLoop.mock.calls).toEqual([[null]]);
    expect(el.querySelector('.afs-error')!.textContent).toBe('A-Frame stopped: tick 3 broke');
    cleanup();
    expect(el.childElementCount).toBe(0);
  });

  it('an uncaught error in the iframe stops the loop, and only the first is shown', async () => {
    const { el, engine, win } = await mountAll();
    const { ErrorEvent: FrameErrorEvent } = win as unknown as { ErrorEvent: typeof ErrorEvent };
    win.dispatchEvent(new FrameErrorEvent('error', { error: new Error('first'), message: 'first' }));
    win.dispatchEvent(new FrameErrorEvent('error', { error: new Error('second'), message: 'second' }));
    expect(engine.setAnimationLoop.mock.calls).toEqual([[null]]);
    expect([...el.querySelectorAll('.afs-error')].map((box) => box.textContent)).toEqual(['A-Frame stopped: first']);
  });
});
