// flow.plugins = [continuous]: jumps between far-apart values read as counting through the gap
import 'number-flow';
// The docs write from 'number-flow', but its types miss the plugin exports in 0.6.2.
import { continuous } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1200, 8734, 4021, 9999, 150, 6428];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each jump keeps the digits right of the first changed one spinning a full loop.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '60px' : '110px';

  const flow = document.createElement('number-flow');
  flow.format = { useGrouping: false };
  flow.plugins = [continuous];
  box.append(flow);
  stage.root.append(box);

  let index = 0;
  flow.update(VALUES[0]);

  const jump = (value: number) => {
    flow.update(value);
    stage.info(`flow.plugins = [continuous]\nvalue -> ${value}`);
  };
  stage.every(stage.preview ? 2000 : 2400, () => {
    index = (index + 1) % VALUES.length;
    jump(VALUES[index]!);
  });

  stage.button('Random', { onClick: () => jump(Math.floor(Math.random() * 10000)) });
  stage.button('+1', { onClick: () => jump(Number(flow.value) + 1) });
  stage.button('+100', { onClick: () => jump(Number(flow.value) + 100) });

  stage.say('plugins = [continuous]');
  return stage.dispose;
};

export default mount;
