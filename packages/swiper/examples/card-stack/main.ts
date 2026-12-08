// Card Stack: a deck of picture cards you throw aside, with the cards effect
import Swiper from 'swiper';
import { EffectCards } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Drag the top card left or right to throw it.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) =>
        h('div.swiper-slide', { style: `background:${scene(i).tint}` }, [
          h('img', { src: picture(i, 300, 400), alt: '' }),
          h('div.name', [h('b', scene(i).title), h('span', scene(i).place)]),
        ]),
      ),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [EffectCards],
      effect: 'cards',
      grabCursor: true,
      // Each card behind the active one sits 8px further back, turned 2° more.
      cardsEffect: { perSlideOffset: 8, perSlideRotate: 2, rotate: true, slideShadows: true },
    }),
  );
  const report = (): void => stage.info(`activeIndex: ${swiper.activeIndex} of ${swiper.slides.length - 1}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    const ghost = createGhost(stage, swiperEl);
    stage.say("effect: 'cards'");
    stage.play(async () => {
      for (;;) {
        for (let i = 0; i < 3; i++) {
          await ghost.drag(-110, 8, { ms: 260 });
          await stage.wait(700);
        }
        for (let i = 0; i < 3; i++) {
          await ghost.drag(110, -8, { ms: 260 });
          await stage.wait(700);
        }
      }
    });
  } else {
    stage.say('Cards effect: the deck fans out behind the top card.');
    stage.button('Previous', { onClick: () => swiper.slidePrev() });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
