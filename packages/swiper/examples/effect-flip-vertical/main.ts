// Vertical Flip: a flip effect that turns around the horizontal axis
import Swiper from 'swiper';
import { EffectFlip } from 'swiper/modules';
import type { FlipEffectOptions } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-flip';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag up and down, or press Next." });

  let direction: 'horizontal' | 'vertical' = 'vertical';

  // direction: 'vertical' makes the flip tumble instead of turn.
  const cfg: FlipEffectOptions = { slideShadows: true, limitRotation: true };

  const build = (initial: number): Swiper => {
    const slides = range(6).map((i) =>
      h('div.swiper-slide', [h('img', { src: picture(i, 440, 300), alt: scene(i).title }), h('div.label', scene(i).title)]),
    );
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper', slides)]);
    stage.root.replaceChildren(swiperEl);
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [EffectFlip],
        effect: 'flip',
        grabCursor: true,
        rewind: true,
        initialSlide: initial,
        speed: 700,
        direction,
        flipEffect: cfg,
      }),
    );
    const show = (): void => stage.info(`activeIndex: ${swiper.activeIndex}\nflipEffect: ${JSON.stringify(cfg)}`);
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
    stage.say("direction: 'vertical'");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Vertical flip: slides tumble over like a notepad page.");
    stage.select<'horizontal' | 'vertical'>("direction", {
      options: [{ value: 'horizontal', label: "horizontal" }, { value: 'vertical', label: "vertical" }],
      value: 'vertical',
      onChange: (v) => { direction = v; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
