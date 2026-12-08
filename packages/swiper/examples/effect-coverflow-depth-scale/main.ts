// Coverflow Depth And Scale: coverflowEffect.depth pushes side slides back, scale shrinks them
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
  const stage = createStage(el, ctx, { hint: "Raise depth for a deeper row, lower scale to shrink the sides." });

  // coverflowEffect.depth: px along Z; coverflowEffect.scale: size of side slides (1 = same).
  const cfg: CoverflowEffectOptions = { rotate: 30, stretch: 0, depth: 200, scale: 0.8, modifier: 1, slideShadows: true };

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
    stage.say("coverflowEffect: { depth: 200, scale: 0.8 }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Depth and scale: side slides recede and shrink the further they are from the centre.");
    stage.slider("depth", {
      min: 0, max: 500, step: 25, value: 200,
      onInput: (v) => { cfg.depth = v; rebuild(); },
    });
    stage.slider("scale", {
      min: 0.4, max: 1, step: 0.05, value: 0.8,
      onInput: (v) => { cfg.scale = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
