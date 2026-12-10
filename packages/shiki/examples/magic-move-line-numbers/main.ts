// Lines are inserted and removed with a gutter: the numbers are tokens too, so they count up and down
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `def greet(name):
    return "Hi " + name

print(greet("Ada"))`,
  `def greet(name):
    name = name.strip()
    if not name:
        return "Hi"
    return "Hi " + name

print(greet("Ada"))`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['dracula'], langs: ['python'] }));

  // `lineNumbers` is a differ option: it makes the tokens include a number per line.
  let numbers = true;
  const machine = createMagicMoveMachine(
    (code, ln) => codeToKeyedTokens(highlighter, code, { lang: 'python', theme: 'dracula' }, ln),
    { lineNumbers: numbers },
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  const renderer = new MagicMoveRenderer(pre, { duration: 800, stagger: 4 });
  renderer.replace(machine.commit(steps[0]!).current);

  let i = 0;
  const show = () => {
    // Per commit, the second argument overrides the machine's options.
    const { previous, current } = machine.commit(steps[i]!, { lineNumbers: numbers });
    renderer.replace(previous);
    void renderer.render(current);
  };
  stage.say('Each line number is a keyed token: new lines push the old numbers down and fade new ones in.');
  stage.button('Add / remove lines', {
    onClick: () => {
      i = (i + 1) % steps.length;
      show();
    },
  });
  stage.toggle('Line numbers', {
    checked: true,
    onChange: (on) => {
      numbers = on;
      show();
    },
  });
  stage.every(stage.preview ? 2800 : 3600, () => {
    i = (i + 1) % steps.length;
    show();
  });

  return stage.dispose;
};

export default mount;
