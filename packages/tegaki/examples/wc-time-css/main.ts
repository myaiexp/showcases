// time="css" on <tegaki-renderer>: the writing follows --tegaki-progress, animated with element.animate
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No Tegaki clock here: a CSS animation of --tegaki-progress is the only thing moving.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '46px' : '92px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'CSS driven');
  tag.setAttribute('time', 'css');
  pane.append(tag);

  // The engine keeps --tegaki-progress on its own container (the element's shadow root holds it),
  // so the animation goes there; a value set on the host would be shadowed by the container's.
  const container = tag.engine!.element;
  const run = container.animate({ '--tegaki-progress': [0, 1] }, { duration: 3200, iterations: Infinity, easing: 'linear' });
  stage.onDispose(() => run.cancel());

  stage.say('<tegaki-renderer time="css"> + animate({ "--tegaki-progress": [0, 1] })');
  stage.every(200, () => stage.info(`--tegaki-progress ${getComputedStyle(container).getPropertyValue('--tegaki-progress').trim()}`));
  return stage.dispose;
};

export default mount;
