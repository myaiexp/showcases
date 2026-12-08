// Typed input: animated = false while typing, animated = true when the field is committed
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type digits: the number follows without animating. Press Enter or leave the field: it snaps to the nearest 100 with animation.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '56px' : '104px';
  const flow = document.createElement('number-flow');
  const state = document.createElement('div');
  state.className = 'state';
  col.append(flow, state);
  stage.root.append(col);

  const type = (text: string): void => {
    // Every keystroke: no animation, so the digits are never mid-spin while typing.
    flow.animated = false;
    flow.update(Number(text) || 0);
    state.textContent = 'typing: animated = false';
    stage.info(`typed "${text}"\nflow.animated = false`);
  };
  const commit = (): number => {
    flow.animated = true;
    const snapped = Math.round(Number(flow.value) / 100) * 100;
    flow.update(snapped);
    state.textContent = 'committed: animated = true';
    stage.info(`commit: update(${snapped})\nflow.animated = true`);
    return snapped;
  };
  flow.update(0);

  if (stage.preview) {
    const words = ['1', '12', '124', '1248', '8', '83', '837', '8374'];
    stage.play(async () => {
      for (let i = 0; ; i = (i + 4) % words.length) {
        for (const w of words.slice(i, i + 4)) {
          type(w);
          await stage.wait(420);
        }
        await stage.wait(300);
        commit();
        await stage.wait(2000);
      }
    });
    stage.say('typing is instant, commit animates');
  } else {
    stage.say('Typing never spins; committing does.');
    const field = stage.text('value', { value: '0', size: 10, onChange: type });
    field?.input.addEventListener(
      'change',
      () => {
        field.set(String(commit()));
      },
      { signal: stage.signal },
    );
    field?.input.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Enter') field.input.blur();
      },
      { signal: stage.signal },
    );
  }

  return stage.dispose;
};

export default mount;
