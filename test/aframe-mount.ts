// Mounts an A-Frame example in a fake iframe with a fake engine, one step at a time, for the host's tests
import { vi } from 'vitest';
import type { Example, Stage } from '../packages/aframe/shared/frame.ts';
import { mountFrame } from '../packages/aframe/shared/host.ts';
import type { AFrame, Scene } from '../packages/aframe/shared/types.ts';
import { lastFrame } from './fake-frames.ts';

export { useFakeFrames } from './fake-frames.ts';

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

/** Starts a mount and offers each later step of it, so a test can stop at any point. */
export function startMount(example: Partial<Example> = {}, { preview = false, boot }: { preview?: boolean; boot?: () => Promise<AFrame> } = {}) {
  const el = document.createElement('div');
  document.body.append(el);
  const abort = new AbortController();
  const engine = fakeEngine();
  const mounted = mountFrame(el, { preview, signal: abort.signal } as Parameters<typeof mountFrame>[1], 'https://gallery.test/main.ts', 300);
  const settled = vi.fn();
  mounted.then(settled, settled);
  const win = lastFrame();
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
export async function mountAll(example: Partial<Example> = {}, opts?: { preview?: boolean }) {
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
