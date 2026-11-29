// Named markers as a clickable timeline: play any section of the animation by name
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { timeline } from './timeline.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Click a block on the strip: setMarker() turns that marker into the playback segment.' });
  const data = await dotLottieFile('exploding-pigeon');

  const dotLottie = stage.own(new DotLottie({
      canvas: stage.canvas,
      data,
      autoplay: true,
      loop: true,
      // The artwork sits in the lower half of a square comp: cover the width, keep the bottom.
      layout: { fit: 'cover', align: [0.5, 0.85] },
    }));
  const info = readout(stage);
  let picked = false;
  stage.frame.addEventListener('click', () => (picked = true));

  dotLottie.addEventListener('load', () => {
    // markers() lists the animation's named sections: { name, start, end } in frames.
    const markers = dotLottie.markers();
    const strip = timeline(stage.frame, markers, dotLottie.totalFrames, play);
    dotLottie.addEventListener('frame', ({ currentFrame }) => strip.at(currentFrame));

    function play(name: string): void {
      dotLottie.setMarker(name);
      dotLottie.play();
      strip.active(dotLottie.marker ?? '');
      if (info) info.textContent = `marker "${dotLottie.marker}" → segment [${dotLottie.segment?.join(', ')}] of ${dotLottie.totalFrames} frames`;
    }
    for (const m of markers) button(stage, m.name, () => play(m.name));
    button(stage, 'whole animation', () => {
      dotLottie.resetSegment();
      strip.active('');
      if (info) info.textContent = `segment [${dotLottie.segment?.join(', ')}]`;
    });

    // Cards (and the full view, until a block is clicked) step through the markers in turn.
    let n = 0;
    play(markers[0]!.name);
    dotLottie.addEventListener('loop', () => {
      if (stage.preview || !picked) play(markers[++n % markers.length]!.name);
    });
  });
  return stage.dispose;
};

export default mount;
