// The same function recoloured in a light theme, then re-tokenised as Python, then in another dark theme
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const ts = `function add(a, b) {
  return a + b
}`;
const py = `def add(a, b):
    return a + b`;
const steps: { lang: 'ts' | 'python'; theme: string; code: string }[] = [
  { lang: 'ts', theme: 'vitesse-dark', code: ts },
  { lang: 'ts', theme: 'vitesse-light', code: ts },
  { lang: 'python', theme: 'vitesse-light', code: py },
  { lang: 'python', theme: 'dracula', code: py },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(
    await createHighlighter({ themes: ['vitesse-dark', 'vitesse-light', 'dracula'], langs: ['ts', 'python'] }),
  );

  // The machine only gives its callback the code, so the lang and theme of the step being
  // committed come from here. They are part of each step's hash, which keeps steps apart.
  let step = steps[0]!;
  const machine = createMagicMoveMachine((code, ln) =>
    codeToKeyedTokens(highlighter, code, { lang: step.lang, theme: step.theme }, ln),
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  const tag = stage.pane('mm-tag');
  const renderer = new MagicMoveRenderer(pre, { duration: 900, stagger: 5 });
  const label = () => (tag.textContent = `${step.lang} · ${step.theme}`);
  label();
  renderer.replace(machine.commit(step.code).current);

  let i = 0;
  const go = (to: number) => {
    i = (to + steps.length) % steps.length;
    step = steps[i]!;
    label();
    const { previous, current } = machine.commit(step.code);
    renderer.replace(previous);
    void renderer.render(current);
  };
  stage.say('Same code, new theme: tokens stay and recolour. New language: tokens that still match slide, the rest fade.');
  stage.button('◀ Back', { onClick: () => go(i - 1) });
  stage.button('Next ▶', { onClick: () => go(i + 1) });
  stage.every(stage.preview ? 2200 : 3000, () => go(i + 1));

  return stage.dispose;
};

export default mount;
