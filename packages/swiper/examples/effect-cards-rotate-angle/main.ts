// Cards Rotate Per Slide: cardsEffect.perSlideRotate sets the tilt of each card
import Swiper from 'swiper';
import { EffectCards } from 'swiper/modules';
import type { CardsEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-cards';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Raise the angle for a messier deck." });

  // cardsEffect.perSlideRotate: degrees of extra rotation per card.
  const cfg: CardsEffectOptions = { perSlideOffset: 8, perSlideRotate: 8, rotate: true, slideShadows: true };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 320, 400), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectCards],
        effect: 'cards',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        cardsEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\ncardsEffect: ${JSON.stringify(cfg)}`);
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
    stage.say("cardsEffect: { perSlideRotate: 8 }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Rotate per slide: each card behind is tilted a little more.");
    stage.slider("perSlideRotate", {
      min: 0, max: 15, step: 1, value: 8,
      onInput: (v) => { cfg.perSlideRotate = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
