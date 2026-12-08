// Grid Fill Order: fill row or column decides the numbering order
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
  const stage = createStage(el, ctx, { hint: "Switch fill between row and column and follow the numbers." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(12).map(tile))]);
  stage.root.append(swiperEl);

  const create = (fill: 'row' | 'column'): Swiper => {
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [Grid],
        slidesPerView: 3,
        spaceBetween: 10,
        grid: { rows: 2, fill },
      }),
    );
    stage.info(`grid.fill: '${fill}'  ·  rows: 2  ·  slidesPerView: 3`);
    return sw;
  };
  let swiper = create('row');

  if (stage.preview) {
    stage.say("grid: { rows: 2, fill: 'row' }");
    let fill: 'row' | 'column' = 'row';
    stage.every(3200, () => {
      fill = fill === 'row' ? 'column' : 'row';
      swiper.destroy(true, true);
      swiper = create(fill);
      stage.say(`grid: { rows: 2, fill: '${fill}' }`);
    });
  } else {
    stage.say("'row' reads left to right then down; 'column' reads top to bottom then right.");
    stage.select<'row' | 'column'>('fill', {
      options: [
        { value: 'row', label: 'row' },
        { value: 'column', label: 'column' },
      ],
      value: 'row',
      onChange: (fill) => {
        swiper.destroy(true, true);
        swiper = create(fill);
      },
    });
  }

  return stage.dispose;
};

export default mount;
