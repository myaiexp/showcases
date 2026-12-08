// Coverflow Gallery: a centred 3D carousel of pictures with looping autoplay and bullets
import Swiper from 'swiper';
import { Autoplay, EffectCoverflow, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag or click a side picture. Autoplay pauses while you hover.' });

  // The docs' layout: .swiper > .swiper-wrapper > .swiper-slide, plus a pagination element.
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(9).map((i) =>
        h('div.swiper-slide', [
          h('img', { src: picture(i, 480, 360), alt: scene(i).title }),
          h('div.label', [h('b', scene(i).title), h('span', scene(i).place)]),
        ]),
      ),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [EffectCoverflow, Pagination, Autoplay],
      effect: 'coverflow',
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: 'auto',
      loop: true,
      slideToClickedSlide: true,
      coverflowEffect: {
        rotate: 40,
        stretch: 0,
        depth: 160,
        modifier: 1,
        slideShadows: true,
      },
      autoplay: { delay: stage.preview ? 1600 : 2600, pauseOnMouseEnter: true },
      pagination: { el: '.swiper-pagination', clickable: true, dynamicBullets: true },
    }),
  );

  swiper.on('realIndexChange', () => stage.info(`realIndex: ${swiper.realIndex}  ·  ${scene(swiper.realIndex).title}`));
  stage.info(`realIndex: ${swiper.realIndex}  ·  ${scene(swiper.realIndex).title}`);
  stage.say(stage.preview ? "effect: 'coverflow'" : 'Coverflow: side slides rotate back in 3D around the centred one.');

  return stage.dispose;
};

export default mount;
