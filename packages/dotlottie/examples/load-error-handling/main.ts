// loadError: what the player says about data it cannot load
import { DotLottie, type Data } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, eventLog } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Each button loads data the player cannot use, except the last.' });
  const good = await lottieJson('walker');
  const log = eventLog(stage, 8);
  const label = caption(stage, 'waiting');

  const cases: [string, Data][] = [
    ['not JSON', 'this is not an animation'],
    ['cut-off JSON', good.slice(0, 400)],
    ['empty object', {}],
    ['not a ZIP', new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]).buffer],
    ['good animation', good],
  ];

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: good, autoplay: true, loop: true }));
  let current = '';
  dotLottie.addEventListener('loadError', ({ error }) => {
    label.textContent = `loadError: ${current}`;
    log?.(`loadError (${current}): ${error.message}`);
  });
  dotLottie.addEventListener('load', () => {
    label.textContent = `load: ${current}`;
    log?.(`load (${current}): isLoaded ${dotLottie.isLoaded}`);
  });

  const feed = (i: number): void => {
    const [name, data] = cases[i]!;
    current = name;
    dotLottie.load({ data, autoplay: true, loop: true });
    log?.(`load() with ${name}; isLoaded ${dotLottie.isLoaded}`);
  };
  for (const [i, [name]] of cases.entries()) button(stage, name, () => feed(i));

  if (stage.preview) {
    // Alternate a failing load with the good one, so the card is mostly alive.
    const order = [0, 4, 1, 4, 2, 4, 3, 4];
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(1500);
      feed(order[n++ % order.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
