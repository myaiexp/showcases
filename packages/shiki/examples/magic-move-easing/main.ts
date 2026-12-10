// The same swap runs in two blocks with different easing curves, so the feel of the motion can be compared
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `let a = 1
let b = 2
let c = 3`,
  `let c = 3
let a = 1
let b = 2`,
];

const curves = [
  { value: 'linear', label: 'linear' },
  { value: 'ease', label: 'ease (default)' },
  { value: 'ease-in-out', label: 'ease-in-out' },
  { value: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)', label: 'overshoot' },
  { value: 'steps(6, end)', label: 'steps(6)' },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: ['github-dark'], langs: ['js'] }));
  const row = stage.pane('mm-row');

  // One machine and renderer per block; `easing` is any CSS timing function.
  const block = (easing: string) => {
    const machine = createMagicMoveMachine((code, ln) =>
      codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'github-dark' }, ln),
    );
    const pre = document.createElement('pre');
    pre.className = 'shiki-magic-move-container';
    stage.pane('mm-frame', row).append(pre);
    const tag = stage.pane('mm-tag', row);
    const renderer = new MagicMoveRenderer(pre, { duration: 1100, easing });
    const label = () => (tag.textContent = renderer.options.easing);
    label();
    renderer.replace(machine.commit(steps[0]!).current);
    let i = 0;
    return {
      renderer,
      label,
      go() {
        i = (i + 1) % steps.length;
        const { previous, current } = machine.commit(steps[i]!);
        renderer.replace(previous);
        void renderer.render(current);
      },
    };
  };
  const left = block('linear');
  const right = block('cubic-bezier(0.68, -0.6, 0.32, 1.6)');

  stage.say('Same duration, same tokens: only the timing function differs.');
  stage.select('Right block easing', {
    options: curves,
    value: right.renderer.options.easing,
    onChange: (v) => {
      right.renderer.options.easing = v;
      right.label();
    },
  });
  stage.button('Swap both', { onClick: () => (left.go(), right.go()) });
  stage.every(stage.preview ? 2400 : 3000, () => (left.go(), right.go()));

  return stage.dispose;
};

export default mount;
