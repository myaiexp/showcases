// setMarker(): play one labelled range of an animation
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { button, caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'The marker names come from the file, not from the page.' });
  const data = await dotLottieFile('exploding-pigeon');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, 'whole animation');

  const play = (name: string): void => {
    dotLottie.setMarker(name);
    label.textContent = `setMarker('${dotLottie.marker ?? name}')`;
  };
  dotLottie.addEventListener('load', () => {
    // markers() is {name, start, end} in frames, and only filled once loaded.
    const names = dotLottie.markers().map((m) => m.name);
    for (const name of names) button(stage, name, () => play(name));
    if (stage.preview) {
      let n = 0;
      stage.repeat(async () => {
        play(names[n++ % names.length]!);
        await stage.wait(2200);
      }, 0);
    }
  });
  return stage.dispose;
};

export default mount;
