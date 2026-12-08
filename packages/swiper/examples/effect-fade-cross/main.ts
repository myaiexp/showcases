// Cross-Fade Pictures: fade mode "cross-fade" against the default fade
import Swiper from 'swiper';
import { EffectFade } from 'swiper/modules';
import type { FadeEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-fade';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag or press Next, then toggle cross-fade to compare the two modes." });

  // fadeEffect.mode: 'default' fades only the outgoing slide; 'cross-fade' fades both at once.
  const cfg: FadeEffectOptions = { mode: 'cross-fade' };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 560, 380), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectFade],
        effect: 'fade',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        speed: 900,
        fadeEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\nfadeEffect: ${JSON.stringify(cfg)}`);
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
    stage.say("fadeEffect: { mode: 'cross-fade' }");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Cross-fade: the outgoing slide fades out while the incoming one fades in.");
    stage.toggle("cross-fade", {
      checked: true,
      onChange: (v) => { cfg.mode = v ? 'cross-fade' : 'default'; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
