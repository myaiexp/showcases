// el.plugins = [plugin objects] beats the plugins attribute; setting it back to undefined restores the attribute
import { glowPlugin, registerTegakiElement, strokeGradientPlugin, taperPlugin, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
TegakiEngine.registerPlugin(taperPlugin);
registerTegakiElement();

const objects = [strokeGradientPlugin(), glowPlugin({ radius: 0.1, color: '#00ccff' })];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The attribute says taper the whole time. The property, while set, wins.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '46px' : '92px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'Which wins?');
  tag.setAttribute('loop', '');
  tag.setAttribute('plugins', 'taper');
  pane.append(tag);

  const apply = (useProperty: boolean): void => {
    tag.plugins = useProperty ? objects : undefined;
    stage.say(useProperty ? 'el.plugins = [strokeGradientPlugin(), glowPlugin(...)]' : 'el.plugins = undefined, so plugins="taper" applies');
  };
  apply(true);
  const toggle = stage.toggle('el.plugins set', { checked: true, onChange: apply });
  stage.every(3200, (i) => {
    const on = i % 2 === 1;
    toggle?.set(on);
    apply(on);
  });
  return stage.dispose;
};

export default mount;
