// plugins="taper strokeGradient" or a JSON array: registered plugins named in an HTML attribute
import { glowPlugin, registerTegakiElement, strokeGradientPlugin, taperPlugin, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
TegakiEngine.registerPlugin(glowPlugin, strokeGradientPlugin, taperPlugin);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '38px' : '70px';

  const add = (text: string, plugins: string): void => {
    const pane = stage.pane({ label: `plugins='${plugins}'` });
    pane.style.fontSize = fontSize;
    const tag = document.createElement('tegaki-renderer') as TegakiElement;
    tag.setAttribute('font', 'Caveat');
    tag.setAttribute('text', text);
    tag.setAttribute('loop', '');
    tag.setAttribute('plugins', plugins);
    pane.append(tag);
  };
  add('Tapered', 'taper');
  add('Glowing rainbow', '["strokeGradient", ["glow", {"radius": 0.1, "color": "#00ccff"}]]');

  stage.say('plugins="taper"  or  plugins=\'["strokeGradient", ["glow", { ... }]]\'');
  return stage.dispose;
};

export default mount;
