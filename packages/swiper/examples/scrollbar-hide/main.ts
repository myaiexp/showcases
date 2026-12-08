// Scrollbar Auto Hide: hide fades the scrollbar out after you stop
import Swiper from 'swiper';
import { Scrollbar } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/scrollbar';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const tile = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Drag the slides and watch the scrollbar appear and fade. Toggle hide to compare." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(10).map(tile)), h('div.swiper-scrollbar')]);
  stage.root.append(swiperEl);

  const create = (hide: boolean): Swiper => {
    const sw = stage.own(
      new Swiper(swiperEl, {
        modules: [Scrollbar],
        slidesPerView: stage.preview ? 2 : 3,
        spaceBetween: 10,
        scrollbar: { el: '.swiper-scrollbar', hide, draggable: true },
      }),
    );
    const report = (): void => stage.info(`hide: ${hide}  ·  progress: ${sw.progress.toFixed(3)}`);
    sw.on('progress', report);
    report();
    return sw;
  };
  let swiper = create(true);

  if (stage.preview) {
    stage.say('scrollbar: { hide: true }');
    // Step forward, pause so the bar fades, step again; walk back at the end.
    stage.every(2600, () => (swiper.isEnd ? swiper.slideTo(0, 600) : swiper.slideTo(swiper.activeIndex + 2, 500)));
  } else {
    stage.say('With hide on, the bar only shows while the slider is moving.');
    stage.toggle('hide', {
      checked: true,
      onChange: (on) => {
        swiper.destroy(true, true);
        swiper = create(on);
      },
    });
    stage.button('Step', { onClick: () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideTo(swiper.activeIndex + 2)) });
  }

  return stage.dispose;
};

export default mount;
