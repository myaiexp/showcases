// A custom Plugin whose onUpdate lists the keyed parts of the new value and what is new
import 'number-flow';
// The docs write from 'number-flow', but its types miss the plugin exports in 0.6.2.
import type { Plugin } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [9.99, 1249.5, 84, 12300.75, 560.2, 7.05];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Keys are numbered right to left in the integer part, so they stay stable as digits are added.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '40px' : '70px';

  const chips = document.createElement('div');
  chips.className = 'chips';

  // onUpdate runs on every update after the first, before the digits move.
  const logKeys: Plugin = {
    onUpdate(data, prev, flow) {
      const prevKeys = new Set([...prev.pre, ...prev.integer, ...prev.fraction, ...prev.post].map((p) => p.key));
      chips.replaceChildren();
      for (const part of [...data.pre, ...data.integer, ...data.fraction, ...data.post]) {
        const chip = document.createElement('span');
        chip.textContent = part.key;
        if (!prevKeys.has(part.key)) chip.dataset.new = '';
        chips.append(chip);
      }
      stage.info(
        `onUpdate(data, prev, flow)\n` +
          `  value:       ${prev.value} -> ${data.value}\n` +
          `  text:        ${prev.valueAsString} -> ${data.valueAsString}\n` +
          `  trend:       ${flow.computedTrend}\n` +
          `  pre:         ${data.pre.map((p) => p.key).join(' ')}\n` +
          `  integer:     ${data.integer.map((p) => p.key).join(' ')}\n` +
          `  fraction:    ${data.fraction.map((p) => p.key).join(' ')}\n` +
          `  new keys:    ${[...data.pre, ...data.integer, ...data.fraction, ...data.post].map((p) => p.key).filter((k) => !prevKeys.has(k)).join(' ') || 'none'}`,
      );
    },
  };

  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD' };
  flow.plugins = [logKeys];
  box.append(flow, chips);
  stage.root.append(box);

  let index = 0;
  flow.update(VALUES[0]);
  stage.info('Press Next value: onUpdate does not run for the first update()');

  const next = () => {
    index = (index + 1) % VALUES.length;
    flow.update(VALUES[index]);
  };
  stage.every(2400, next);
  stage.button('Next value', { onClick: next });

  stage.say('onUpdate sees the new parts: highlighted keys are new');
  return stage.dispose;
};

export default mount;
