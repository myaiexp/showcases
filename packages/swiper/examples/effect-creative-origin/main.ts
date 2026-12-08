// Creative Transform Origin: creativeEffect origin: the point the rotation swings around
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
  const stage = createStage(el, ctx, { hint: "Change the origin and drag: the slides swing around a different point." });

  const mirror: Record<string, string> = { 'left center': 'right center', 'right center': 'left center' };

  // origin: any transform-origin, such as 'left center' or 'center bottom'.
  const cfg: CreativeEffectOptions = { prev: { origin: 'left center', translate: ['-100%', 0, 0], rotate: [0, 100, 0] }, next: { origin: 'right center', translate: ['100%', 0, 0], rotate: [0, -100, 0] } };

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
        speed: 800,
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
    stage.say("origin: 'left center'");
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say("Origin: slides swing around the chosen edge like doors.");
    stage.select<string>("prev origin", {
      options: [{ value: 'left center', label: "left edge (door)" }, { value: 'center bottom', label: "bottom edge" }, { value: 'center top', label: "top edge" }, { value: 'center center', label: "centre" }],
      value: 'left center',
      onChange: (v) => { cfg.prev = { ...cfg.prev, origin: v }; cfg.next = { ...cfg.next, origin: mirror[v] ?? v }; rebuild(); },
    });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
