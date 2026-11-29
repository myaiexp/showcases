// DotLottie.preload(), the `ready` and `load` events, and the isReady / isLoaded flags over time
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, eventLog } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Each press builds a fresh player and logs when it becomes ready and loaded.' });
  const log = eventLog(stage, 8);
  const label = caption(stage, 'preload()');
  const data = await lottieJson('growup');
  let player: DotLottie | null = null;

  const start = async (): Promise<void> => {
    const t0 = performance.now();
    const at = (): string => `${(performance.now() - t0).toFixed(0).padStart(4)} ms`;
    log?.(`${at()}  preload() called`);
    await DotLottie.preload(); // resolves when the WASM is compiled
    if (stage.disposed) return;
    log?.(`${at()}  preload() resolved`);

    player?.destroy();
    const next = stage.own(new DotLottie({ canvas: stage.canvas, data, autoplay: true, loop: true }));
    player = next;
    log?.(`${at()}  constructed: isReady ${next.isReady}, isLoaded ${next.isLoaded}`);
    next.addEventListener('ready', () => {
      log?.(`${at()}  ready: isReady ${next.isReady}`);
      label.textContent = 'ready';
    });
    next.addEventListener('load', () => {
      log?.(`${at()}  load: isLoaded ${next.isLoaded}, ${next.totalFrames} frames`);
      label.textContent = 'loaded';
    });
  };

  button(stage, 'Build a player', () => void start());
  void start();
  return stage.dispose;
};

export default mount;
