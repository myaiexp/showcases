// fallback-font="..." chooses the CSS font for characters the bundle has no strokes for
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import hershey from 'tegaki/fonts/hershey-script';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(hershey);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '34px' : '64px';

  const add = (label: string, fallback?: string): void => {
    const pane = stage.pane({ label });
    pane.style.fontSize = fontSize;
    const tag = document.createElement('tegaki-renderer') as TegakiElement;
    tag.setAttribute('font', 'Hershey Script 1-stroke Tegaki vp8jn0');
    tag.setAttribute('text', 'Hello ★ Привет');
    tag.setAttribute('loop', '');
    if (fallback) tag.setAttribute('fallback-font', fallback);
    pane.append(tag);
  };
  add('no fallback-font');
  add('fallback-font="monospace"', 'monospace');

  stage.say('the ★ and Cyrillic have no strokes: they show in the fallback font');
  return stage.dispose;
};

export default mount;
