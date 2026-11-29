// Variable configurator: a text box, a colour, a checkbox and a select pass values to one badge composition
import type { Mount } from '@/types.ts';
import { checkbox, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const values = { name: 'Ada Vance', accent: '#ff6b2b', vip: true, shape: 'round' };
  let token = 0;
  const play = () => {
    const script = `<script>window.__hfVariables = ${JSON.stringify(values)};</script>`;
    return stage.play(composition.replace('<script src', `${script}<script src`));
  };
  const again = () => {
    const mine = ++token;
    stage.after(300, () => mine === token && void play());
  };

  if (stage.bar) {
    const name = document.createElement('input');
    name.value = values.name;
    name.maxLength = 18;
    name.setAttribute('aria-label', 'Name');
    name.addEventListener('input', () => {
      values.name = name.value || ' ';
      again();
    });
    const color = document.createElement('input');
    color.type = 'color';
    color.value = values.accent;
    color.setAttribute('aria-label', 'Accent colour');
    color.addEventListener('input', () => {
      values.accent = color.value;
      again();
    });
    stage.bar.append(name, color);
  }
  checkbox(stage, 'VIP ribbon', true, (v) => {
    values.vip = v;
    again();
  });
  select(stage, 'Shape', ['round', 'square'] as const, (v) => {
    values.shape = v;
    again();
  });
  await play();
  if (!ctx.preview) stage.say('name and accent are direct bindings; vip and shape are read with getVariables()');
  return stage.dispose;
};

export default mount;
