// <tegaki-renderer> configured by attributes alone: font, text, loop, speed and playing
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The element finds its font by registered name.
TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every control is a setAttribute call on the element.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '44px' : '88px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'Attributes');
  tag.setAttribute('loop', '');
  tag.setAttribute('speed', '1');
  pane.append(tag);

  const show = (): void => stage.info(tag.outerHTML);
  const setSpeed = (speed: number): void => {
    tag.setAttribute('speed', String(speed));
    stage.say(`<tegaki-renderer speed="${speed}">`);
    show();
  };

  const speed = stage.slider('speed', { min: 0.25, max: 4, step: 0.25, value: 1, onInput: setSpeed });
  stage.toggle('playing', {
    checked: true,
    onChange: (on) => {
      tag.setAttribute('playing', String(on));
      show();
    },
  });
  stage.toggle('loop', {
    checked: true,
    onChange: (on) => {
      tag.toggleAttribute('loop', on);
      show();
    },
  });

  stage.say('<tegaki-renderer font="Caveat" text="Attributes" loop speed="1">');
  show();
  const speeds = [0.5, 2, 1];
  stage.every(3000, (i) => {
    const next = speeds[i % speeds.length]!;
    speed?.set(next);
    setSpeed(next);
  });
  return stage.dispose;
};

export default mount;
