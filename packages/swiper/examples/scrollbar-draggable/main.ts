// Scrollbar Draggable: a scrollbar you can grab, with snapOnRelease
import Swiper from 'swiper';
import { Scrollbar } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/scrollbar';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the thumb of the scrollbar under the slides, or drag the slides." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(12).map(tile)), h('div.swiper-scrollbar')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Scrollbar],
      slidesPerView: stage.preview ? 2 : 3,
      spaceBetween: 10,
      scrollbar: { el: '.swiper-scrollbar', draggable: true, snapOnRelease: true },
    }),
  );

  let dragging = false;
  const report = (): void =>
    stage.info(`progress: ${swiper.progress.toFixed(3)}  ·  activeIndex: ${swiper.activeIndex}  ·  dragging the thumb: ${dragging}`);
  swiper.on('progress', report);
  swiper.on('scrollbarDragStart', () => ((dragging = true), report()));
  swiper.on('scrollbarDragEnd', () => ((dragging = false), report()));
  report();

  if (stage.preview) {
    stage.say('scrollbar: { draggable: true }');
    const ghost = createGhost(stage, swiperEl);
    stage.play(async () => {
      for (;;) {
        await stage.wait(900);
        await ghost.drag(-170, 0, { ms: 450, y: 70 });
        await stage.wait(900);
        await ghost.drag(-170, 0, { ms: 450, y: 70 });
        await stage.wait(900);
        await ghost.drag(340, 0, { ms: 600, y: 70 });
      }
    });
  } else {
    stage.say('The thumb is a handle: grab it and the slides follow.');
    stage.toggle('snapOnRelease', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.scrollbar as object, { snapOnRelease: on });
      },
    });
  }

  return stage.dispose;
};

export default mount;
