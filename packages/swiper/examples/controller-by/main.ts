// By slide snaps the follower, by container tracks it smoothly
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

const slide = (i: number, n: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1} / ${n}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the lower slider (12 slides) slowly and watch the upper one (3 slides) in each mode." });
  const topEl = h('div.swiper.top', [h('div.swiper-wrapper', range(3).map((i) => slide(i * 4, 3)))]);
  const bottomEl = h('div.swiper.bottom', [h('div.swiper-wrapper', range(12).map((i) => slide(i, 12)))]);
  stage.root.append(topEl, bottomEl);

  const follower = stage.own(new Swiper(topEl, { modules: [Controller] }));
  const create = (by: 'slide' | 'container'): Swiper => {
    const sw = stage.own(
      new Swiper(bottomEl, { modules: [Controller], grabCursor: true, controller: { control: follower, by } }),
    );
    const report = (): void => stage.info(`by: '${by}'  ·  lower.activeIndex: ${sw.activeIndex}/12  ·  upper.translate: ${Math.round(follower.translate)} px`);
    sw.on('slideChange', report);
    sw.on('setTranslate', report);
    report();
    return sw;
  };
  let leader = create('container');

  if (stage.preview) {
    stage.say("controller: { control: upper, by: 'container' }");
    const ghost = createGhost(stage, bottomEl);
    stage.play(async () => {
      for (;;) {
        for (let n = 0; n < 3; n++) {
          await stage.wait(1200);
          await ghost.drag(-120, 0, { ms: 900, y: 160 });
        }
        await stage.wait(1000);
        leader.slideTo(0);
      }
    });
  } else {
    stage.say("'slide' follows slide by slide; 'container' follows the share of the whole travel.");
    stage.select<'slide' | 'container'>('by', {
      options: [
        { value: 'container', label: 'container' },
        { value: 'slide', label: 'slide' },
      ],
      value: 'container',
      onChange: (by) => {
        leader.destroy(true, true);
        leader = create(by);
      },
    });
  }

  return stage.dispose;
};

export default mount;
