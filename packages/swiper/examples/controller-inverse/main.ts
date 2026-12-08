// Controller Inverse: a follower that moves the opposite way
import Swiper from 'swiper';
import { Controller } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/controller';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}. ${scene(i).title}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the lower slider and watch the upper one move the other way." });
  const topEl = h('div.swiper.top', [h('div.swiper-wrapper', range(6).map(slide))]);
  const bottomEl = h('div.swiper.bottom', [h('div.swiper-wrapper', range(6).map((i) => h('div.swiper-slide', [h('img', { src: picture(i), alt: '' }), h('b.num', `${i + 1}`)])))]);
  stage.root.append(topEl, bottomEl);

  const follower = stage.own(new Swiper(topEl, { modules: [Controller], initialSlide: 5 }));
  const leader = stage.own(
    new Swiper(bottomEl, {
      modules: [Controller],
      grabCursor: true,
      controller: { control: follower, inverse: true },
    }),
  );

  const report = (): void => stage.info(`lower.activeIndex: ${leader.activeIndex}  ·  upper.activeIndex: ${follower.activeIndex}  ·  inverse: ${(leader.params.controller as { inverse: boolean }).inverse}`);
  leader.on('slideChange', report);
  follower.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('controller: { control: upper, inverse: true }');
    const ghost = createGhost(stage, bottomEl);
    stage.play(async () => {
      for (;;) {
        for (let n = 0; n < 3; n++) {
          await stage.wait(1200);
          await ghost.drag(-110, 0, { ms: 300, y: 160 });
        }
        await stage.wait(1200);
        leader.slideTo(0);
      }
    });
  } else {
    stage.say('Only the lower slider controls the upper one, and with inverse it runs backwards.');
    stage.toggle('inverse', {
      checked: true,
      onChange: (on) => {
        Object.assign(leader.params.controller as object, { inverse: on });
        report();
      },
    });
    stage.button('Lower: next', { onClick: () => leader.slideNext() });
  }

  return stage.dispose;
};

export default mount;
