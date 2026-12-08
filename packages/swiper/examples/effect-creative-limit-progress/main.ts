// Creative Limit Progress: creativeEffect.limitProgress: how many side slides get their own state
import Swiper from 'swiper';
import { EffectCreative } from 'swiper/modules';
import type { CreativeEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-creative';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Raise limitProgress and the outer slides keep stepping back." });

  // limitProgress: the number of side slides over which prev/next keep changing.
  const cfg: CreativeEffectOptions = { limitProgress: 3, prev: { translate: ['-45%', 0, -200], opacity: 0.8 }, next: { translate: ['45%', 0, -200], opacity: 0.8 } };

  const build = (initial: number): Swiper => {
    const slides = range(8).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 460, 300), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectCreative],
        effect: 'creative',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        slidesPerView: 'auto',
        centeredSlides: true,
        speed: 600,
        creativeEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\ncreativeEffect: ${JSON.stringify(cfg)}`);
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
    stage.say("creativeEffect: { limitProgress: 3 }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Limit progress: the transform grows for this many slides on each side of the active one.");
    stage.slider("limitProgress", {
      min: 1, max: 4, step: 1, value: 3,
      onInput: (v) => { cfg.limitProgress = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
