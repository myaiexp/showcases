// Grid Rows: grid.rows stacks slides into rows
import Swiper from 'swiper';
import { Grid } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/grid';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('b.num', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Change the number of rows and drag the grid sideways." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(16).map(tile))]);
  stage.root.append(swiperEl);

  const create = (rows: number): Swiper => {
    swiperEl.style.setProperty('--rows', String(rows));
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [Grid],
        slidesPerView: stage.preview ? 2 : 3,
        spaceBetween: 10,
        grid: { rows },
      }),
    );
    const report = (): void => stage.info(`grid.rows: ${rows}  ·  slides: ${sw.slides.length}  ·  activeIndex: ${sw.activeIndex}`);
    sw.on('slideChange', report);
    report();
    return sw;
  };
  let swiper = create(2);

  if (stage.preview) {
    stage.say('grid: { rows: 2 }');
    stage.every(1400, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('Slides fill each column of the grid before the slider moves on to the next column.');
    stage.slider('rows', {
      min: 1,
      max: 4,
      step: 1,
      value: 2,
      onInput: (n) => {
        swiper.destroy(true, true);
        swiper = create(n);
      },
    });
  }

  return stage.dispose;
};

export default mount;
