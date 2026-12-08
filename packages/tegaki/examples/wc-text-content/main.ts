// <tegaki-renderer> text: the text attribute, the element's text content, or both (attribute wins)
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '30px' : '56px';

  const add = (label: string, setup: (tag: TegakiElement) => void): void => {
    const pane = stage.pane({ label });
    pane.style.fontSize = fontSize;
    const tag = document.createElement('tegaki-renderer') as TegakiElement;
    tag.setAttribute('font', 'Caveat');
    tag.setAttribute('loop', '');
    setup(tag);
    pane.append(tag);
  };

  add('<tegaki-renderer>From content</tegaki-renderer>', (tag) => {
    tag.textContent = 'From content';
  });
  add('<tegaki-renderer text="From the attribute">', (tag) => {
    tag.setAttribute('text', 'From the attribute');
  });
  add('text="Attribute wins" + content', (tag) => {
    tag.setAttribute('text', 'Attribute wins');
    tag.textContent = 'Content loses';
  });

  stage.say('text attribute first, textContent as the fallback');
  return stage.dispose;
};

export default mount;
