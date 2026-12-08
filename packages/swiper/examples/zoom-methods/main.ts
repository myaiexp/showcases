// Zoom Methods: zoom.in, zoom.out and zoom.toggle called from buttons
import Swiper from 'swiper';
import { Zoom } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/zoom';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('div.swiper-zoom-container', [h('img', { src: picture(i + 4), alt: scene(i + 4).title })])]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Pick a ratio and press in(); out() and toggle() need no argument." });
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(4).map(slide))]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { modules: [Zoom], zoom: { maxRatio: 5 } }));

  const report = (what = ''): void => stage.info(`zoom.scale: ${swiper.zoom.scale.toFixed(2)}  ·  maxRatio: 5${what && `  ·  ${what}`}`);
  swiper.on('zoomChange', (_s, scale) => stage.info(`zoomChange → ${scale.toFixed(2)}`));
  report();

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        stage.say('zoom.in(2)');
        swiper.zoom.in(2);
        await stage.wait(1700);
        stage.say('zoom.in(3.5)');
        swiper.zoom.in(3.5);
        await stage.wait(1700);
        stage.say('zoom.out()');
        swiper.zoom.out();
        await stage.wait(1700);
        stage.say('zoom.toggle()');
        swiper.zoom.toggle();
        await stage.wait(1700);
        swiper.zoom.toggle();
        await stage.wait(1200);
      }
    });
  } else {
    stage.say('The methods act on the current slide, with the same animation as a double click.');
    let ratio = 2;
    stage.slider('ratio', { min: 1.5, max: 5, step: 0.5, value: ratio, onInput: (v) => (ratio = v) });
    stage.button('zoom.in(ratio)', { onClick: () => swiper.zoom.in(ratio) });
    stage.button('zoom.out()', { onClick: () => swiper.zoom.out() });
    stage.button('zoom.toggle()', { onClick: () => swiper.zoom.toggle() });
  }

  return stage.dispose;
};

export default mount;
