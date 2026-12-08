// Pagination Dynamic Bullets: a few bullets that scale away from the active one
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}. ${scene(i).title}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Slide through the 16 slides and change how many bullets stay full size." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(16).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const create = (main: number): Swiper => {
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [Pagination],
        pagination: { el: '.swiper-pagination', dynamicBullets: true, dynamicMainBullets: main, clickable: true },
      }),
    );
    const report = (): void => stage.info(`activeIndex: ${sw.activeIndex}  ·  dynamicMainBullets: ${main}`);
    sw.on('slideChange', report);
    report();
    return sw;
  };
  let swiper = create(1);

  if (stage.preview) {
    stage.say('dynamicBullets: true');
    stage.every(900, () => (swiper.isEnd ? swiper.slideTo(0, 600) : swiper.slideNext()));
  } else {
    stage.say('Only the bullets near the active one are shown; the rest shrink to nothing.');
    stage.slider('dynamicMainBullets', { min: 1, max: 5, step: 1, value: 1, onInput: (n) => {
        swiper.destroy(true, true);
        swiper = create(n);
      },
    });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
