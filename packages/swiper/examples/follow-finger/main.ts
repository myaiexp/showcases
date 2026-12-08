// Follow Finger: with followFinger false the slider moves only after release
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 12, hint: 'Drag both rows slowly: only the top one tracks you.' });

  const rows = [true, false].map((followFinger) => {
    const swiperEl = h('div.swiper', [
      h(
        'div.swiper-wrapper',
        range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 5).tint}` }, i === 0 ? `followFinger: ${followFinger}` : `${i + 1}`)),
      ),
    ]);
    stage.root.append(swiperEl);
    const swiper = stage.own(new Swiper(swiperEl, { followFinger, spaceBetween: 8, slidesPerView: 1.3 }));
    return { swiperEl, swiper };
  });

  if (stage.preview) {
    const ghosts = rows.map((r) => createGhost(stage, r.swiperEl));
    stage.say('followFinger: true / false');
    stage.play(async () => {
      for (;;) {
        for (const dir of [-1, -1, 1, 1]) {
          for (let i = 0; i < 2; i++) {
            const box = rows[i]!.swiperEl;
            await ghosts[i]!.drag(dir * 140, 0, { y: box.offsetTop + box.offsetHeight / 2, ms: 900 });
            await stage.wait(300);
          }
        }
      }
    });
  } else {
    stage.say('followFinger: false animates only when you let go.');
  }

  return stage.dispose;
};

export default mount;
