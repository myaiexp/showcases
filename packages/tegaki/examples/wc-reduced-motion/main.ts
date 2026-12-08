// reduced-motion="never" writes the text out; reduced-motion="always" shows it finished
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: "'user' follows the OS setting prefers-reduced-motion; your OS decides what this card does." });
  const fontSize = stage.preview ? '36px' : '72px';

  const add = (mode: string): TegakiElement => {
    const pane = stage.pane({ label: `reduced-motion="${mode}"` });
    pane.style.fontSize = fontSize;
    const tag = document.createElement('tegaki-renderer') as TegakiElement;
    tag.setAttribute('font', 'Caveat');
    tag.setAttribute('text', 'Hold still');
    tag.setAttribute('loop', '');
    tag.setAttribute('reduced-motion', mode);
    pane.append(tag);
    return tag;
  };
  add('never');
  const second = add('always');

  stage.select('second element', {
    options: ['always', 'never', 'user'].map((v) => ({ value: v, label: v })),
    value: 'always',
    onChange: (mode) => second.setAttribute('reduced-motion', mode),
  });
  stage.say('reduced-motion="never" writes it out; "always" draws it finished');
  return stage.dispose;
};

export default mount;
