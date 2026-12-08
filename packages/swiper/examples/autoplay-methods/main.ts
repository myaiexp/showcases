// Autoplay Methods: start, stop, pause and resume called by hand
import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/autoplay';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Press the four buttons and read the flags and the event log." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Autoplay],
      loop: true,
      autoplay: { delay: stage.preview ? 1100 : 1800 },
    }),
  );

  let log: string[] = [];
  const report = (what?: string): void => {
    if (what) log = [what, ...log].slice(0, 5);
    stage.info(`running: ${swiper.autoplay.running}  ·  paused: ${swiper.autoplay.paused}\nevents: ${log.join(', ')}`);
  };
  swiper.on('autoplayStart', () => report('start'));
  swiper.on('autoplayStop', () => report('stop'));
  swiper.on('autoplayPause', () => report('pause'));
  swiper.on('autoplayResume', () => report('resume'));
  report();

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        stage.say('autoplay running');
        await stage.wait(2600);
        stage.say('autoplay.pause()');
        swiper.autoplay.pause();
        await stage.wait(1800);
        stage.say('autoplay.resume()');
        swiper.autoplay.resume();
        await stage.wait(2400);
        stage.say('autoplay.stop()');
        swiper.autoplay.stop();
        await stage.wait(1800);
        stage.say('autoplay.start()');
        swiper.autoplay.start();
      }
    });
  } else {
    stage.say('pause() freezes the countdown and resume() continues it; stop() and start() end and restart autoplay.');
    stage.button('start()', { onClick: () => swiper.autoplay.start() });
    stage.button('stop()', { onClick: () => swiper.autoplay.stop() });
    stage.button('pause()', { onClick: () => swiper.autoplay.pause() });
    stage.button('resume()', { onClick: () => swiper.autoplay.resume() });
  }

  return stage.dispose;
};

export default mount;
