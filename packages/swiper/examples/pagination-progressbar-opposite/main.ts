// A progress bar on the other axis than the slider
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
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Toggle progressbarOpposite and compare where the bar sits." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(7).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl);

  const create = (opposite: boolean): Swiper => {
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [Pagination],
        pagination: { el: '.swiper-pagination', type: 'progressbar', progressbarOpposite: opposite },
      }),
    );
    const report = (): void => stage.info(`progressbarOpposite: ${opposite}  ·  activeIndex: ${sw.activeIndex}`);
    sw.on('slideChange', report);
    report();
    return sw;
  };
  let swiper = create(true);

  if (stage.preview) {
    stage.say('progressbarOpposite: true');
    stage.every(1100, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('A horizontal slider normally gets a horizontal bar; opposite turns it vertical.');
    stage.toggle('progressbarOpposite', { checked: true, onChange: (on) => {
        swiper.destroy(true, true);
        swiper = create(on);
      },
    });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
