// Cards Slide Shadows: cardsEffect.slideShadows shades the cards behind the top one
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
  const stage = createStage(el, ctx, { hint: "Toggle slideShadows and look at the cards behind the top." });

  // cardsEffect.slideShadows: dim cards behind the top one.
  const cfg: CardsEffectOptions = { perSlideOffset: 10, perSlideRotate: 4, rotate: true, slideShadows: false };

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
    stage.say("cardsEffect: { slideShadows: false }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Shadows: cards further back are dimmed.");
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
