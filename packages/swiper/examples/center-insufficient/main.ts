// Center Insufficient: when slides run short of slidesPerView, centre them instead of left-align
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, padding: 12, hint: 'Change how many slides there are: below four, the bottom row centres them.' });

  const rows = [false, true].map((center) => {
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper'), h('div.tag', `centerInsufficientSlides: ${center}`)]);
    stage.root.append(swiperEl);
    return stage.own(new Swiper(swiperEl, { slidesPerView: 4, spaceBetween: 8, centerInsufficientSlides: center }));
  });

  // Rebuild the slides in both rows, then update() so Swiper re-measures.
  const setCount = (n: number): void => {
    for (const swiper of rows) {
      swiper.wrapperEl.replaceChildren(
        ...range(n).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
      );
      swiper.update();
    }
    stage.info(`${n} slides, slidesPerView: 4  ·  isLocked: ${rows[0]!.isLocked}`);
  };
  setCount(2);

  if (stage.preview) {
    stage.every(1300, (i) => setCount([2, 3, 1, 3][i % 4]!));
    stage.say('centerInsufficientSlides');
  } else {
    stage.say('With fewer slides than slidesPerView, the bottom row centres them.');
    stage.slider('slides', { min: 1, max: 6, step: 1, value: 2, onInput: setCount });
  }

  return stage.dispose;
};

export default mount;
