// Coverflow Stretch In Pixels And Percent: coverflowEffect.stretch as a number of px or a percentage string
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
  const stage = createStage(el, ctx, { hint: "Try a negative pixel value, then a percentage." });

  // coverflowEffect.stretch: 'px' as a number, or a percentage of the slide width as a string.
  const cfg: CoverflowEffectOptions = { rotate: 40, stretch: 0, depth: 120, modifier: 1, slideShadows: true };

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
    stage.say("coverflowEffect: { stretch: '40%' }");
    stage.every(1700, () => swiper.slideNext());
  } else {
    stage.say("Stretch: space added between side slides, in pixels or as a percent of the slide.");
    stage.slider("stretch (px)", {
      min: -150, max: 150, step: 10, value: 0,
      onInput: (v) => { cfg.stretch = v; rebuild(); },
    });
    stage.select<`${number}%`>("stretch (%)", {
      options: [{ value: '-40%', label: "-40%" }, { value: '-20%', label: "-20%" }, { value: '0%', label: "0%" }, { value: '20%', label: "20%" }, { value: '40%', label: "40%" }, { value: '60%', label: "60%" }],
      value: '0%',
      onChange: (v) => { cfg.stretch = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
