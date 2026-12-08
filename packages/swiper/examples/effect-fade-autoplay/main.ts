// Fade Slideshow With Autoplay: a fading slideshow driven by the autoplay module
import Swiper from 'swiper';
import { EffectFade, Autoplay } from 'swiper/modules';
import type { FadeEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-fade';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "It advances on its own, and keeps going after you drag it." });

  let delay = 2000;

  // fadeEffect.mode: 'cross-fade'; autoplay supplies the clock.
  const cfg: FadeEffectOptions = { mode: 'cross-fade' };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 560, 380), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectFade, Autoplay],
        effect: 'fade',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        speed: 1000,
        autoplay: { delay, disableOnInteraction: false },
        fadeEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\nfadeEffect: ${`${JSON.stringify(cfg)} autoplay.delay: ${delay} running: ${swiper.autoplay.running}`}`);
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
    stage.say("autoplay: { delay: 2000 }");

  } else {
    stage.say("Fade slideshow: autoplay moves to the next slide every delay milliseconds.");
    stage.slider("delay (ms)", {
      min: 800, max: 5000, step: 200, value: 2000,
      onInput: (v) => { delay = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
