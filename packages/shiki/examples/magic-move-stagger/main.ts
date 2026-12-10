// A function is rewritten and every token starts its move a few milliseconds after the one before it
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `function clamp(n, lo, hi) {
  if (n < lo) return lo
  if (n > hi) return hi
  return n
}`,
  `const clamp = (n, lo, hi) =>
  Math.min(hi, Math.max(lo, n))

clamp(15, 0, 10)`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const highlighter = stage.own(await createHighlighter({ themes: ['catppuccin-mocha'], langs: ['js'] }));
  const machine = createMagicMoveMachine((code, ln) =>
    codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'catppuccin-mocha' }, ln),
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  const tag = stage.pane('mm-tag');

  // `stagger` is the extra delay, in milliseconds, per token in document order.
  const renderer = new MagicMoveRenderer(pre, { duration: 500, stagger: 12 });
  const setStagger = (ms: number) => {
    renderer.options.stagger = ms;
    tag.textContent = `stagger: ${ms} ms per token`;
  };
  setStagger(12);
  renderer.replace(machine.commit(steps[0]!).current);

  let i = 0;
  const go = () => {
    i = (i + 1) % steps.length;
    const { previous, current } = machine.commit(steps[i]!);
    renderer.replace(previous);
    void renderer.render(current);
  };
  stage.say('With a stagger the change sweeps across the code like a wave instead of moving as one block.');
  stage.slider('Stagger', { min: 0, max: 40, step: 1, value: 12, format: (v) => `${v} ms`, onInput: setStagger });
  stage.button('Rewrite', { onClick: go });
  stage.every(stage.preview ? 2800 : 3600, (n) => {
    if (stage.preview) setStagger(n % 2 ? 20 : 4);
    go();
  });

  return stage.dispose;
};

export default mount;
