// History Slide Paths: each slide gets a real path such as slides/desert, and a new slider starts from the URL
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { swiperFrame } from '../../shared/frame.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['glacier', 'dunes', 'city', 'aurora', 'sea', 'pines'];
const CSS = `.swiper{width:100%;height:100%}.swiper-slide{position:relative;overflow:hidden}
.swiper-slide img{display:block;width:100%;height:100%;object-fit:cover}
.cap{position:absolute;left:12px;top:10px;padding:2px 10px;border-radius:10px;background:rgba(0,0,0,.6);font:12px ui-monospace,monospace}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Slide, then press "New slider from URL": it starts on the slide the path names.' });
  // History uses history.pushState with real paths, so it runs in an iframe page of its own.
  const frame = await swiperFrame(stage, { css: CSS });
  const { doc, win } = frame;

  const build = (): InstanceType<typeof frame.Swiper> => {
    const slides = NAMES.map((name, i) =>
      frame.h('div.swiper-slide', { 'data-history': name }, [
        frame.h('img', { src: picture(i, 520, 340), alt: scene(i).title }),
        frame.h('div.cap', `data-history="${name}"`),
      ]),
    );
    const pagination = frame.h('div.swiper-pagination');
    const swiperEl = frame.h('div.swiper', [frame.h('div.swiper-wrapper', slides), pagination]);
    doc.body.replaceChildren(swiperEl);
    const swiper = stage.own(
      new frame.Swiper(swiperEl, {
        // key is the path segment before the slide name: .../slides/dunes
        history: { key: 'slides', replaceState: stage.preview },
        pagination: { el: pagination, clickable: true },
        grabCursor: true,
      }),
    );
    const show = (): void => {
      stage.info(`iframe path: ${win.location.pathname}\nactive slide: ${swiper.activeIndex}  ·  data-history: ${NAMES[swiper.activeIndex]}`);
      if (stage.preview) stage.say(`history  …${win.location.pathname.slice(-18)}`);
    };
    swiper.on('slideChange', show);
    swiper.on('transitionEnd', show);
    win.addEventListener('popstate', show, { signal: stage.signal });
    show();
    return swiper;
  };

  let swiper = build();

  if (stage.preview) {
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say('History: every slide has its own path; a slider created at that path opens on that slide.');
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
    stage.button('New slider from URL', {
      onClick: () => {
        swiper.destroy(true, true);
        swiper = build();
      },
      title: 'Destroy the slider and create another: it reads its first slide from the path',
    });
  }

  return stage.dispose;
};

export default mount;
