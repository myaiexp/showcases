// el.engine.update({ timing }) reaches the engine behind <tegaki-renderer>
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The docs show timing: { charDuration }; 1.1.0 has no such key, so this uses glyphGap.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '44px' : '88px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'Take your time');
  tag.setAttribute('loop', '');
  pane.append(tag);

  const gap = (glyphGap: number): void => {
    tag.engine?.update({ timing: { glyphGap } });
    stage.say(`el.engine.update({ timing: { glyphGap: ${glyphGap} } })`);
  };
  const slider = stage.slider('glyphGap (s)', { min: 0, max: 0.8, step: 0.02, value: 0.1, onInput: gap });
  stage.every(250, () => stage.info(`el.duration ${tag.duration.toFixed(2)}s`));
  stage.say('el.engine.update({ timing: { glyphGap: 0.1 } })');

  const gaps = [0.5, 0, 0.1];
  stage.every(3500, (i) => {
    const next = gaps[i % gaps.length]!;
    slider?.set(next);
    gap(next);
  });
  return stage.dispose;
};

export default mount;
