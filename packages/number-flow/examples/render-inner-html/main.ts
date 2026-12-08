// renderInnerHTML() markup set into an element, then hydrated by update() with the same value
import 'number-flow';
import { renderInnerHTML } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const LOCALES = 'de-DE';
const FORMAT = { style: 'currency', currency: 'EUR' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The string is what a server would send. Pass the same locales, format and value on the client.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '30px' : '78px';
  const slot = document.createElement('div');
  const badge = document.createElement('div');
  badge.className = 'badge';
  box.append(slot, badge);
  stage.root.append(box);

  const run = async () => {
    slot.replaceChildren();
    const value = 1000 + Math.round(Math.random() * 8000) + 0.5;
    const next = value + 250 + Math.round(Math.random() * 3000);

    // 1. Server side: the string only.
    const html = renderInnerHTML(value, { locales: LOCALES, format: FORMAT });
    stage.info(`renderInnerHTML(${value}, { locales: '${LOCALES}', format: ${JSON.stringify(FORMAT)} })\n\n${html}`);

    // 2. The element receives the markup; its shadow root is declarative until it hydrates.
    const flow = document.createElement('number-flow');
    slot.append(flow);
    flow.setHTMLUnsafe(html);
    badge.dataset.state = 'server';
    badge.textContent = 'server markup';
    await stage.wait(1400);

    // 3. Client side: same properties, same value. The first update() hydrates, no animation.
    flow.locales = LOCALES;
    flow.format = FORMAT;
    flow.update(value);
    badge.dataset.state = 'hydrated';
    badge.textContent = 'hydrated';
    await stage.wait(1200);

    // 4. From here every update animates.
    flow.update(next);
    badge.dataset.state = 'live';
    badge.textContent = 'animating';
    await stage.wait(1800);
  };

  let busy = false;
  const cycle = async () => {
    if (busy) return;
    busy = true;
    await run();
    busy = false;
  };
  if (stage.preview) {
    stage.play(async () => {
      for (;;) await run();
    });
  } else {
    stage.play(cycle);
    stage.button('Run again', { onClick: () => void cycle() });
  }

  stage.say('server markup, then hydrate, then animate');
  return stage.dispose;
};

export default mount;
