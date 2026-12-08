// Creative Scale And Opacity: creativeEffect with scale and opacity only: slides zoom through each other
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
  const stage = createStage(el, ctx, { hint: "Drag and watch the pictures zoom through each other." });

  // scale and opacity are interpolated with the slide progress, 1 meaning unchanged.
  const cfg: CreativeEffectOptions = { prev: { opacity: 0, scale: 0.5 }, next: { opacity: 0, scale: 1.6 } };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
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
        speed: 700,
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
    stage.say("prev: { scale: 0.5, opacity: 0 }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Zoom: prev shrinks to the scale, next grows from the scale, both fading.");
    stage.slider("prev scale", {
      min: 0, max: 1, step: 0.05, value: 0.5,
      onInput: (v) => { cfg.prev = { ...cfg.prev, scale: v }; rebuild(); },
    });
    stage.slider("next scale", {
      min: 0.5, max: 3, step: 0.1, value: 1.6,
      onInput: (v) => { cfg.next = { ...cfg.next, scale: v }; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
