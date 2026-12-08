// Touch Ratio: how far the slider moves per pixel dragged
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 12, hint: 'The same drag moves the rows by half, by one and by two times the distance.' });

  const RATIOS = [0.5, 1, 2];
  const rows = RATIOS.map((touchRatio) => {
    const swiperEl = h('div.swiper', [
      h(
        'div.swiper-wrapper',
        range(10).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, i === 0 ? `touchRatio: ${touchRatio}` : `${i + 1}`)),
      ),
    ]);
    stage.root.append(swiperEl);
    const swiper = stage.own(new Swiper(swiperEl, { touchRatio, slidesPerView: 3, spaceBetween: 6 }));
    swiper.on('sliderMove', (s) => stage.info(`touchRatio ${touchRatio}: translate ${Math.round(s.translate)}px`));
    return { swiperEl, swiper };
  });

  if (stage.preview) {
    const ghosts = rows.map((r) => createGhost(stage, r.swiperEl));
    stage.say('touchRatio: 0.5 / 1 / 2');
    stage.play(async () => {
      for (;;) {
        for (let i = 0; i < rows.length; i++) {
          const box = rows[i]!.swiperEl;
          await ghosts[i]!.drag(-90, 0, { x: 200, y: box.offsetTop + box.offsetHeight / 2, ms: 600 });
        }
        await stage.wait(900);
        rows.forEach((r) => r.swiper.slideTo(0, 600));
        await stage.wait(900);
      }
    });
  } else {
    stage.say('touchRatio multiplies the drag distance.');
  }

  return stage.dispose;
};

export default mount;
