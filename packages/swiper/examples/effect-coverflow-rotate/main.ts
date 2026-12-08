// Coverflow Rotation Angle: coverflowEffect.rotate tilts the side slides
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
  const stage = createStage(el, ctx, { hint: "Drag the row, and move the slider to change the angle." });

  // coverflowEffect.rotate: degrees of rotation per slide away from the centre.
  const cfg: CoverflowEffectOptions = { rotate: 50, stretch: 0, depth: 100, modifier: 1, slideShadows: true };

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
    stage.say("coverflowEffect: { rotate: 50 }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Rotation: each step away from the centre turns a slide by rotate degrees.");
    stage.slider("rotate", {
      min: 0, max: 90, step: 5, value: 50,
      onInput: (v) => { cfg.rotate = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
