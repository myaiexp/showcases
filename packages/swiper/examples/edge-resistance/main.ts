// Edge Resistance: pulling past the first slide, with resistanceRatio 0.85, 0.3 and off
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const ROWS = [
  { label: 'resistanceRatio: 0.85', resistance: true, resistanceRatio: 0.85 },
  { label: 'resistanceRatio: 0.3', resistance: true, resistanceRatio: 0.3 },
  { label: 'resistance: false', resistance: false, resistanceRatio: 0 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, padding: 12, hint: 'Pull each row to the right, past its first slide, and hold.' });

  const rows = ROWS.map((row) => {
    const swiperEl = h('div.swiper', [
      h(
        'div.swiper-wrapper',
        range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 1).tint}` }, i === 0 ? row.label : `${i + 1}`)),
      ),
    ]);
    stage.root.append(swiperEl);
    // resistanceRatio scales how far the slider follows a drag past its ends; 0 pins it.
    const swiper = stage.own(
      new Swiper(swiperEl, { slidesPerView: 1.6, spaceBetween: 8, resistance: row.resistance, resistanceRatio: row.resistanceRatio }),
    );
    return { swiperEl, swiper };
  });
  rows[0]!.swiper.on('sliderMove', (s) => stage.info(`top row translate while pulling: ${Math.round(s.translate)}px`));

  if (stage.preview) {
    const ghosts = rows.map((r) => createGhost(stage, r.swiperEl));
    stage.say('resistance / resistanceRatio');
    stage.play(async () => {
      for (;;) {
        for (let i = 0; i < rows.length; i++) {
          const top = rows[i]!.swiperEl.offsetTop + rows[i]!.swiperEl.offsetHeight / 2;
          await ghosts[i]!.drag(120, 0, { x: 60, y: top, ms: 500, hold: 300 });
          await stage.wait(400);
        }
      }
    });
  } else {
    stage.say('Past an end the slider follows the finger less, or not at all.');
  }

  return stage.dispose;
};

export default mount;
