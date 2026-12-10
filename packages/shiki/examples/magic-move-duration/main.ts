// Two versions of an object literal swap places; the slider sets how long each token takes to glide
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `const user = {
  name: 'Ada',
  age: 36,
  admin: false,
}
log(user.name)`,
  `const user = {
  age: 36,
  admin: false,
  name: 'Ada',
}
log(user.age)`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: ['tokyo-night'], langs: ['ts'] }));
  const machine = createMagicMoveMachine((code, ln) =>
    codeToKeyedTokens(highlighter, code, { lang: 'ts', theme: 'tokyo-night' }, ln),
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  const tag = stage.pane('mm-tag');

  // `duration` is in milliseconds and the renderer reads it on every render(), so the
  // public `options` object can change between steps.
  const renderer = new MagicMoveRenderer(pre, { duration: 600, stagger: 2 });
  const setDuration = (ms: number) => {
    renderer.options.duration = ms;
    tag.textContent = `duration: ${ms} ms`;
  };
  setDuration(600);
  renderer.replace(machine.commit(steps[0]!).current);

  let i = 0;
  const go = () => {
    i = (i + 1) % steps.length;
    const { previous, current } = machine.commit(steps[i]!);
    renderer.replace(previous);
    void renderer.render(current);
  };
  stage.say('Slow it down to see the three phases: tokens that vanish, tokens that slide, tokens that appear.');
  stage.slider('Duration', { min: 100, max: 3000, step: 100, value: 600, format: (v) => `${v} ms`, onInput: setDuration });
  stage.button('Swap', { onClick: go });
  // The card alternates a fast and a slow swap so the difference is visible without a slider.
  stage.every(stage.preview ? 2600 : 3600, (n) => {
    if (stage.preview) setDuration(n % 2 ? 1800 : 250);
    go();
  });

  return stage.dispose;
};

export default mount;
