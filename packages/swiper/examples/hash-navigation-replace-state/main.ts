// Hash Navigation Replace State: the hash follows the slider without adding history entries
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { swiperFrame } from '../../shared/frame.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot'];
const CSS = `.swiper{width:100%;height:100%}.swiper-slide{position:relative;overflow:hidden}
.swiper-slide img{display:block;width:100%;height:100%;object-fit:cover}
.cap{position:absolute;left:12px;top:10px;padding:2px 10px;border-radius:10px;background:rgba(0,0,0,.6);font:12px ui-monospace,monospace}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Slide through a few pictures and watch the entry count: replaceState keeps it flat.' });
  const frame = await swiperFrame(stage, { css: CSS });
  const { doc, win } = frame;

  // hashNavigation.replaceState: false pushes an entry per slide; true rewrites the current one.
  let replaceState = true;
  const startLength = win.history.length;

  const build = (): InstanceType<typeof frame.Swiper> => {
    const slides = NAMES.map((name, i) =>
      frame.h('div.swiper-slide', { 'data-hash': name }, [
        frame.h('img', { src: picture(i + 3, 520, 340), alt: scene(i + 3).title }),
        frame.h('div.cap', `data-hash="${name}"`),
      ]),
    );
    const pagination = frame.h('div.swiper-pagination');
    const swiperEl = frame.h('div.swiper', [frame.h('div.swiper-wrapper', slides), pagination]);
    doc.body.replaceChildren(swiperEl);
    const swiper = stage.own(
      new frame.Swiper(swiperEl, {
        hashNavigation: { watchState: true, replaceState: stage.preview || replaceState },
        pagination: { el: pagination, clickable: true },
        grabCursor: true,
      }),
    );
    const show = (): void => {
      const added = win.history.length - startLength;
      stage.info(`replaceState: ${replaceState}\niframe location.hash: ${win.location.hash || '(none)'}\nhistory entries added by this slider: ${added}`);
      if (stage.preview) stage.say(`replaceState: true  ${win.location.hash || '#'}`);
    };
    swiper.on('hashSet', show);
    swiper.on('slideChange', show);
    show();
    return swiper;
  };

  let swiper = build();

  if (stage.preview) {
    stage.every(1900, () => swiper.slideNext());
  } else {
    stage.say('Replace state: changing slides rewrites the hash in place, so Back does not walk through every slide.');
    stage.toggle('replaceState', {
      checked: replaceState,
      onChange: (v) => {
        replaceState = v;
        swiper.destroy(true, true);
        swiper = build();
      },
    });
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Prev', { onClick: () => swiper.slidePrev() });
  }

  return stage.dispose;
};

export default mount;
