// time="<seconds>" on <tegaki-renderer> is controlled time: a slider rewrites the attribute
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The slider only sets the time attribute; the element does the drawing.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '52px' : '104px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'Scrub me!');
  tag.setAttribute('time', '0');

  const time = stage.slider('time (s)', {
    min: 0,
    max: 3,
    step: 0.01,
    value: 0,
    onInput: (t) => {
      tag.setAttribute('time', String(t));
      stage.say(`<tegaki-renderer time="${t.toFixed(2)}">`);
    },
  });
  // Set before the element is connected, so its first engine gets it too.
  tag.onChangeTimeline = (timeline) => {
    if (time) time.input.max = timeline.totalDuration.toFixed(2);
  };
  pane.append(tag);

  stage.say('<tegaki-renderer time="0">');
  if (stage.preview) {
    stage.frame((t) => tag.setAttribute('time', String((tag.duration || 1) * (0.5 - 0.5 * Math.cos(t / 1300)))));
  }
  return stage.dispose;
};

export default mount;
