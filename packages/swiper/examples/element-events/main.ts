// Element Events: swiper* DOM events from <swiper-container>, and the eventsPrefix that renames them
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['slidechange', 'slidenexttransitionstart', 'slideprevtransitionstart', 'touchstart', 'tap', 'reachend', 'reachbeginning'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the slider and read the log: the name is the prefix plus the lowercased Swiper event.' });
  register();

  let prefix = 'swiper';
  const log: string[] = [];

  const build = (): void => {
    const slides = range(6).map((i) =>
      h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
    );
    // events-prefix: the default is "swiper", so slideChange arrives as "swiperslidechange".
    const container = h('swiper-container', { 'events-prefix': prefix, pagination: true, 'pagination-clickable': true, 'grab-cursor': true }, slides);
    stage.root.replaceChildren(container);
    const render = (): void => stage.info(`listening for: ${NAMES.map((n) => prefix + n).join(', ')}\n\n${log.slice(-9).join('\n') || '(no events yet)'}`);
    for (const name of NAMES) {
      container.addEventListener(
        prefix + name,
        (event) => {
          // Swiper's handler arguments arrive as an array in event.detail.
          const [swiper] = (event as CustomEvent<[{ activeIndex: number }]>).detail;
          log.push(`${event.type}  (activeIndex ${swiper.activeIndex})`);
          if (stage.preview) stage.say(event.type);
          else render();
        },
        { signal: stage.signal },
      );
    }
    log.length = 0;
    render();
    if (stage.preview) stage.every(1700, () => container.swiper.slideNext());
  };
  build();

  if (stage.preview) {
    stage.say('addEventListener("swiperslidechange")');
  } else {
    stage.say('Events: every Swiper event is also a DOM event on the element, prefixed and lowercase.');
    stage.select<string>('events-prefix', {
      options: [{ value: 'swiper', label: 'swiper (default)' }, { value: 'my-', label: 'my-' }, { value: 'sw:', label: 'sw:' }],
      value: prefix,
      onChange: (v) => { prefix = v; build(); },
    });
  }

  return stage.dispose;
};

export default mount;
