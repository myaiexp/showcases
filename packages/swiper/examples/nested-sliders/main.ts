// Nested Sliders: a horizontal slider inside each slide of another, with nested: true
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Swipe a picture: the inner slider moves first, and the outer one takes over at its last picture.' });

  const inners: HTMLElement[] = [];
  const outerEl = h('div.swiper.outer', [
    h(
      'div.swiper-wrapper',
      range(3).map((a) => {
        const inner = h('div.swiper.inner', [
          h(
            'div.swiper-wrapper',
            range(3).map((p) => h('div.swiper-slide', [h('img', { src: picture(a * 3 + p, 400, 260), alt: '' })])),
          ),
          h('div.swiper-pagination'),
        ]);
        inners.push(inner);
        return h('div.swiper-slide', [h('div.album', `Album ${a + 1} · ${scene(a * 3).title}`), inner]);
      }),
    ),
  ]);
  stage.root.append(outerEl);

  // Inner sliders are created first, with nested so they claim the swipe before the outer one.
  const innerSwipers = inners.map((inner) =>
    stage.own(new Swiper(inner, { modules: [Pagination], nested: true, spaceBetween: 6, pagination: { el: '.swiper-pagination' } })),
  );
  const outer = stage.own(new Swiper(outerEl, { spaceBetween: 16, slidesPerView: 1.08, centeredSlides: true }));
  const report = (): void =>
    stage.info(`outer.activeIndex: ${outer.activeIndex}  ·  inner.activeIndex: ${innerSwipers[outer.activeIndex]!.activeIndex}`);
  outer.on('slideChange', report);
  innerSwipers.forEach((s) => s.on('slideChange', report));
  report();

  if (stage.preview) {
    // One scripted finger per album: it swipes whichever album is in front.
    const ghosts = inners.map((inner) => createGhost(stage, inner));
    stage.say('nested: true');
    stage.play(async () => {
      for (;;) {
        await ghosts[outer.activeIndex]!.drag(-120, 0, { ms: 280 });
        await stage.wait(800);
        if (outer.isEnd && innerSwipers[outer.activeIndex]!.isEnd) {
          outer.slideTo(0, 800);
          innerSwipers.forEach((s) => s.slideTo(0, 0));
          await stage.wait(1200);
        }
      }
    });
  } else {
    stage.say('nested: true on the inner sliders lets them keep swipes that go their way.');
  }

  return stage.dispose;
};

export default mount;
