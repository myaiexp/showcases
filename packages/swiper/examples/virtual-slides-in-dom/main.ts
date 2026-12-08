// Virtual Slides Already In The DOM: virtual: { enabled: true } on slides written as markup
import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/virtual';
import type { Mount } from '@/types.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const TOTAL = 300;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'The 300 slides below start out as plain markup; Swiper removes all but a few.' });

  // Ordinary slides, as in any non-virtual slider.
  const slides = range(TOTAL).map((i) => h('div.swiper-slide', [h('b', String(i + 1)), h('span', 'from the markup')]));
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
  stage.root.append(swiperEl);
  const before = swiperEl.querySelectorAll('.swiper-slide').length;

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Virtual],
      slidesPerView: stage.preview ? 2 : 3,
      spaceBetween: 12,
      grabCursor: true,
      virtual: { enabled: true },
    }),
  );

  const report = (): void => {
    stage.info(`in the markup before init: ${before}  ·  in the DOM now: ${swiper.slides.length}  ·  cached: ${Object.keys(swiper.virtual.cache).length}`);
    if (stage.preview) stage.say(`${before} slides in the markup, ${swiper.slides.length} in the DOM`);
  };
  swiper.on('virtualUpdate', report);
  report();

  if (stage.preview) {
    stage.every(1100, () => swiper.slideTo(swiper.activeIndex + 3, 500));
  } else {
    stage.say('Virtual from markup: Swiper pulls the slides out of the DOM on init and re-uses them as needed.');
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Last', { onClick: () => swiper.slideTo(TOTAL - 1, 0) });
  }

  return stage.dispose;
};

export default mount;
