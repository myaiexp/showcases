// AppendSlide and prependSlide add slides at the ends
import Swiper from 'swiper';
import { Manipulation } from 'swiper/modules';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

let made = 0;
const mk = (): HTMLElement => {
  made += 1;
  return h('div.swiper-slide', [h('img', { src: picture(made), alt: '' }), h('b.num', `${made}`)]);
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Add slides at either end and watch the count and the active index." });
  made = 0;
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(4).map(mk))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { modules: [Manipulation], slidesPerView: stage.preview ? 2 : 3, spaceBetween: 10 }));

  const report = (): void => stage.info(`slides: ${swiper.slides.length}  ·  activeIndex: ${swiper.activeIndex}`);
  swiper.on('slideChange', report);
  report();
  const append = (): void => {
    swiper.appendSlide(mk());
    report();
  };
  const prepend = (): void => {
    swiper.prependSlide(mk());
    report();
  };

  if (stage.preview) {
    stage.say('appendSlide(el) / prependSlide(el)');
    stage.every(1400, (i) => {
      if (swiper.slides.length > 8) swiper.removeSlide([0, 1, 2, 3]);
      if (i % 2 === 0) {
        append();
        swiper.slideTo(swiper.slides.length - 1);
      } else {
        prepend();
        swiper.slideTo(0);
      }
    });
  } else {
    stage.say('New slides are plain elements; Swiper re-measures and keeps the same slide in view.');
    stage.button('prependSlide', { onClick: prepend });
    stage.button('appendSlide', { onClick: append });
    stage.button('Go to last', { onClick: () => swiper.slideTo(swiper.slides.length - 1) });
  }

  return stage.dispose;
};

export default mount;
