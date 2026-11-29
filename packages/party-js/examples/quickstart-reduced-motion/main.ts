// Quickstart: reducedMotion "play" for one effect, or a temporary default
import { confetti, setDefaultReducedMotion } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'With the system set to reduced motion, the first button draws nothing and the other two still play.',
  });
  const plain = stage.button('Default: skipped');
  const play = stage.button('reducedMotion: "play"');
  const wide = stage.button('setDefaultReducedMotion');
  const aside = stage.preview ? [play] : [plain, play, wide];
  stage.scene.style.flexDirection = 'row';
  if (stage.preview) {
    plain.remove();
    wide.remove();
  }

  // 1. No option: the page-wide default ("skip") applies. Nothing is drawn, but the code carries on.
  plain.addEventListener('click', () => {
    stage.own(confetti(plain, { canvas: stage.canvas }));
  });
  // 2. One effect plays anyway, for particles the user should not miss.
  play.addEventListener('click', () => {
    stage.own(confetti(play, { canvas: stage.canvas, reducedMotion: 'play' }));
  });
  // 3. The default is page-wide, so change it and put it back in the same tick.
  wide.addEventListener('click', () => {
    setDefaultReducedMotion('play');
    stage.own(confetti(wide, { canvas: stage.canvas }));
    setDefaultReducedMotion('skip');
  });

  let i = 0;
  stage.demo(1600, () => stage.press(aside[i++ % aside.length]!));
  return stage.dispose;
};

export default mount;
