// Three delay ratios decide the order of the phases: tokens leave, then survivors move, then new tokens enter
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `const total = items
  .filter(i => i.on)
  .map(i => i.price)`,
  `const total = items
  .map(i => i.price * 2)
  .filter(Boolean)
  .length`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: ['one-dark-pro'], langs: ['js'] }));
  const machine = createMagicMoveMachine((code, ln) =>
    codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'one-dark-pro' }, ln),
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  const tag = stage.pane('mm-tag');

  // Each delay is a ratio of `duration`: 0.3 means "start after 30% of the duration".
  const renderer = new MagicMoveRenderer(pre, { duration: 1400, delayLeave: 0, delayMove: 0.4, delayEnter: 0.8, stagger: 1 });
  const show = () => {
    const o = renderer.options;
    tag.textContent = `leave ${o.delayLeave} · move ${o.delayMove} · enter ${o.delayEnter}`;
  };
  show();
  renderer.replace(machine.commit(steps[0]!).current);

  let i = 0;
  const go = () => {
    i = (i + 1) % steps.length;
    const { previous, current } = machine.commit(steps[i]!);
    renderer.replace(previous);
    void renderer.render(current);
  };
  stage.say('Leave first, move second, enter last: the defaults overlap them, these ratios pull them apart.');
  const ratio = (label: string, key: 'delayLeave' | 'delayMove' | 'delayEnter') =>
    stage.slider(label, {
      min: 0,
      max: 1,
      step: 0.05,
      value: renderer.options[key],
      onInput: (v) => {
        renderer.options[key] = v;
        show();
      },
    });
  ratio('Leave delay', 'delayLeave');
  ratio('Move delay', 'delayMove');
  ratio('Enter delay', 'delayEnter');
  stage.button('Swap', { onClick: go });
  stage.every(stage.preview ? 3200 : 4200, go);

  return stage.dispose;
};

export default mount;
