// Creative Perspective Switch: creativeEffect.perspective on and off for transforms that use Z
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
  const stage = createStage(el, ctx, { hint: "Toggle perspective and drag." });

  // perspective: true adds the 3D context the Z and rotateX/rotateY transforms need.
  const cfg: CreativeEffectOptions = { perspective: true, prev: { translate: ['-100%', 0, -200], rotate: [0, 70, 0] }, next: { translate: ['100%', 0, -200], rotate: [0, -70, 0] } };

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
    stage.say("creativeEffect: { perspective: true }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Perspective: rotateY and translateZ need it to look 3D.");
    stage.toggle("perspective", {
      checked: true,
      onChange: (v) => { cfg.perspective = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
