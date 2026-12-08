// Element Parts: styling the shadow DOM of <swiper-container> from outside with ::part()
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type Theme = 'plain' | 'warm' | 'mint';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The page CSS styles ::part(bullet-active), ::part(button-next), ::part(container) and more.' });
  register();

  const slides = range(6).map((i) =>
    h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
  );
  // navigation, pagination and scrollbar render their elements, each exposed as a part (style.css).
  const container = h(
    'swiper-container',
    { navigation: !stage.preview, pagination: true, 'pagination-clickable': true, scrollbar: !stage.preview, loop: true, 'grab-cursor': true, class: 'warm' },
    slides,
  );
  stage.root.append(container);

  const setTheme = (theme: Theme): void => {
    container.className = theme;
    stage.info(`swiper-container.${theme}::part(container | wrapper | button-prev | button-next | pagination | bullet | bullet-active | scrollbar)`);
  };
  setTheme('warm');

  if (stage.preview) {
    stage.say('swiper-container::part(bullet-active)');
    stage.every(1700, () => container.swiper.slideNext());
    stage.every(5400, () => setTheme(container.className === 'warm' ? 'mint' : 'warm'));
  } else {
    stage.say('Parts: the shadow DOM exposes named parts, so page CSS can restyle them with ::part().');
    stage.select<Theme>('theme class', {
      options: [{ value: 'plain', label: 'plain' }, { value: 'warm', label: 'warm' }, { value: 'mint', label: 'mint' }],
      value: 'warm',
      onChange: setTheme,
    });
  }

  return stage.dispose;
};

export default mount;
