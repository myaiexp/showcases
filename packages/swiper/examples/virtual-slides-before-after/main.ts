// Virtual addSlidesBefore And After: widen the window of pre-rendered slides
import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/virtual';
import type { Mount } from '@/types.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Raise the numbers and the rendered range grows on that side of the active slide.' });

  const slides = Array.from({ length: 1000 }, (_, i) => `<b>${i + 1}</b><span>slide</span>`);
  // virtual.addSlidesBefore / addSlidesAfter: extra slides kept rendered on each side.
  const virtual = { slides, cache: true, addSlidesBefore: 2, addSlidesAfter: 4 };

  const build = (initial: number): Swiper => {
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [Virtual],
        slidesPerView: stage.preview ? 2 : 3,
        spaceBetween: 12,
        grabCursor: true,
        initialSlide: initial,
        virtual: { ...virtual },
      }),
    );
    const report = (): void => {
      const { from, to } = swiper.virtual;
      stage.info(`addSlidesBefore: ${virtual.addSlidesBefore}  ·  addSlidesAfter: ${virtual.addSlidesAfter}\nactive: ${swiper.activeIndex}  ·  rendered: ${from}…${to}  ·  in the DOM: ${swiper.slides.length}`);
      if (stage.preview) stage.say(`rendered ${from}…${to} (${swiper.slides.length} in the DOM)`);
    };
    swiper.on('virtualUpdate', report);
    report();
    return swiper;
  };

  let swiper = build(10);
  const rebuild = (): void => {
    const at = swiper.activeIndex;
    swiper.destroy(true, true);
    swiper = build(at);
  };

  if (stage.preview) {
    stage.every(1300, () => swiper.slideTo(swiper.activeIndex + 2, 500));
  } else {
    stage.say('Window: slidesPerView plus addSlidesBefore and addSlidesAfter decide what stays in the DOM.');
    stage.slider('addSlidesBefore', {
      min: 0, max: 10, step: 1, value: virtual.addSlidesBefore,
      onInput: (v) => { virtual.addSlidesBefore = v; rebuild(); },
    });
    stage.slider('addSlidesAfter', {
      min: 0, max: 10, step: 1, value: virtual.addSlidesAfter,
      onInput: (v) => { virtual.addSlidesAfter = v; rebuild(); },
    });
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
  }

  return stage.dispose;
};

export default mount;
