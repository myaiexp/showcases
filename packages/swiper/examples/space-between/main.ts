// Space Between: the gap Swiper leaves between slides, in px
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, padding: 16, hint: 'Slide the gap: Swiper re-lays the slides with update().' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { slidesPerView: 3, spaceBetween: 10 }));

  // spaceBetween is a margin Swiper puts on each slide, so it must not come from CSS margins.
  const setGap = (gap: number): void => {
    swiper.params.spaceBetween = gap;
    swiper.update();
    stage.info(`spaceBetween: ${gap}  ·  slide width: ${Math.round(swiper.slidesSizesGrid[0] ?? 0)}px`);
  };
  setGap(10);

  if (stage.preview) {
    stage.frame((t) => setGap(Math.round(20 + Math.sin(t / 700) * 20)));
    stage.say('spaceBetween');
  } else {
    stage.say('With slidesPerView fixed at 3, a wider gap makes each slide narrower.');
    stage.slider('spaceBetween', { min: 0, max: 80, step: 1, value: 10, onInput: setGap });
  }

  return stage.dispose;
};

export default mount;
