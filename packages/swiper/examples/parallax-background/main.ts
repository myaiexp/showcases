// Parallax Background: a wide background that moves slower than the slides
import Swiper from 'swiper';
import { Parallax, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/parallax';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('div.title', `Slide ${i + 1}`), h('div.sub', 'The background moves a little less')]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the slides: the picture behind drifts at its own pace." });
  const swiperEl = h('div.swiper', [
    h('img.parallax-bg', { src: picture(3, 960, 400), alt: '', 'data-swiper-parallax': '-23%' }),
    h('div.swiper-wrapper', range(5).map(slide)),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Parallax, Pagination],
      parallax: true,
      speed: 700,
      pagination: { el: '.swiper-pagination', clickable: true },
    }),
  );

  const report = (): void => stage.info(`progress: ${swiper.progress.toFixed(3)}  ·  background offset: -23% of its width × progress`);
  swiper.on('progress', report);
  report();

  if (stage.preview) {
    stage.say('data-swiper-parallax="-23%"');
    stage.every(1900, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('Percentages are of the element\'s own width, so the picture is made wider than the slider.');
    stage.button('Previous', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
