// DisableOnInteraction stops autoplay for good after a swipe
import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the slider once with each setting, and press Restart autoplay when it has stopped." });
  const badge = h('div.badge', 'running');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl, badge);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      grabCursor: true,
      autoplay: { delay: stage.preview ? 1300 : 2000, disableOnInteraction: true },
    }),
  );

  const report = (): void => {
    badge.textContent = swiper.autoplay.running ? 'autoplay running' : 'autoplay stopped';
    badge.classList.toggle('held', !swiper.autoplay.running);
    stage.info(`autoplay.running: ${swiper.autoplay.running}  ·  disableOnInteraction: ${(swiper.params.autoplay as { disableOnInteraction: boolean }).disableOnInteraction}`);
  };
  swiper.on('autoplayStart', report);
  swiper.on('autoplayStop', report);
  report();

  if (stage.preview) {
    stage.say('autoplay: { disableOnInteraction: true }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await stage.wait(2200);
        await ghost.drag(-120, 0, { ms: 300 });
        await stage.wait(2200);
        swiper.autoplay.start();
      }
    });
  } else {
    stage.say('One swipe and the timer is gone for good; set it false and the swipe only delays the next step.');
    stage.toggle('disableOnInteraction', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.autoplay as object, { disableOnInteraction: on });
        report();
      },
    });
    stage.button('Restart autoplay', { onClick: () => swiper.autoplay.start() });
  }

  return stage.dispose;
};

export default mount;
