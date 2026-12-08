// First update is instant: update() on a new flow sets the value, later calls animate
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A fresh flow shows nothing until its first update(), which never animates.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '54px' : '100px';
  const slot = document.createElement('div');
  slot.className = 'slot';
  const state = document.createElement('div');
  state.className = 'state';
  col.append(slot, state);
  stage.root.append(col);

  let flow: HTMLElementTagNameMap['number-flow'] | null = null;
  const report = (what: string): void => {
    const created = flow ? String(flow.created) : '-';
    state.textContent = `created: ${created}`;
    stage.info(`${what}\nflow.created === ${created}`);
  };

  // A new element has created === false; the first update() builds its shadow DOM.
  const create = (): void => {
    flow?.remove();
    flow = document.createElement('number-flow');
    flow.format = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };
    slot.append(flow);
    report('new <number-flow>, no update() yet');
  };

  const set = (value: number): void => {
    if (!flow) create();
    const wasCreated = flow!.created;
    flow!.update(value);
    report(`update(${value}): ${wasCreated ? 'animated' : 'first update, set instantly'}`);
  };

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        create();
        await stage.wait(900);
        set(420);
        await stage.wait(1300);
        set(9185);
        await stage.wait(1500);
        set(731);
        await stage.wait(1700);
      }
    });
    stage.say('first update jumps, the rest roll');
  } else {
    stage.say('Press "New flow", then update() twice: only the second call animates.');
    create();
    stage.button('New flow', { onClick: create });
    stage.button('update(random)', { onClick: () => set(Math.floor(Math.random() * 10_000)) });
  }

  return stage.dispose;
};

export default mount;
