// flow.nonce is copied onto the shadow root's <style> element when the first update() builds it
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The nonce must be set before the first update(): the style element is built once.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '46px' : '78px';
  const slot = document.createElement('div');
  const rows = document.createElement('div');
  rows.className = 'rows';
  box.append(slot, rows);
  stage.root.append(box);

  let nonce = 'r4nd0m-n0nce';
  let flow = document.createElement('number-flow');
  let count = 0;

  const build = () => {
    flow.remove();
    flow = document.createElement('number-flow');
    flow.format = { style: 'currency', currency: 'EUR' };
    flow.nonce = nonce; // before update(): the shadow <style> is created then
    slot.append(flow);
    flow.update(120 + count * 35);
    const style = flow.shadowRoot!.querySelector('style')!;
    rows.replaceChildren();
    for (const [name, value] of [
      ['flow.nonce', flow.nonce],
      ['shadow <style>.nonce', style.nonce],
    ] as const) {
      const row = document.createElement('div');
      const key = document.createElement('span');
      key.textContent = name;
      const val = document.createElement('b');
      val.textContent = value ? `"${value}"` : '(empty)';
      row.append(key, val);
      rows.append(row);
    }
    stage.info(`flow.nonce = ${JSON.stringify(flow.nonce)}\nstyle.nonce = ${JSON.stringify(style.nonce)}`);
  };
  build();

  stage.every(1800, () => {
    count++;
    flow.update(120 + count * 35 + (count % 3) * 17.5);
  });

  stage.text('Nonce', {
    value: nonce,
    on: 'change',
    onChange: (value) => {
      nonce = value;
      build();
    },
  });

  stage.say('flow.nonce reaches the style element inside the shadow root');
  return stage.dispose;
};

export default mount;
