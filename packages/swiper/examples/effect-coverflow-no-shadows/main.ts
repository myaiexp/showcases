// Coverflow Without Slide Shadows: coverflowEffect.slideShadows off for a flat, bright row
import Swiper from 'swiper';
import { EffectCoverflow } from 'swiper/modules';
import type { CoverflowEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Toggle the shadows and compare the side slides." });

  // coverflowEffect.slideShadows: false skips the .swiper-slide-shadow-* elements.
  const cfg: CoverflowEffectOptions = { rotate: 45, stretch: 0, depth: 100, modifier: 1, slideShadows: false };

  const build = (initial: number): Swiper => {
    const slides = range(7).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 420, 300), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectCoverflow],
        effect: 'coverflow',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        centeredSlides: true,
        slidesPerView: 'auto',
        coverflowEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\ncoverflowEffect: ${JSON.stringify(cfg)}`);
    swiper.on('slideChange', show);
    show();
    return swiper;
  };

  let swiper = build(0);
  // Options are read when the effect is set up, so a changed option rebuilds the slider in place.
  const rebuild = (): void => {
    const at = swiper.activeIndex;
    swiper.destroy(true, true);
    swiper = build(at);
  };

  if (stage.preview) {
    stage.say("coverflowEffect: { slideShadows: false }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Shadows off: the side slides keep full brightness.");
    stage.toggle("slideShadows", {
      checked: false,
      onChange: (v) => { cfg.slideShadows = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
