// Two machines run the same two snippets: one remembers the last step, the other calls reset() before each
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `const a = load('a.json')
show(a)
save(a)`,
  `const b = load('b.json')
save(b)
show(b)`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['aurora-x'], langs: ['js'] }));
  const row = stage.pane('mm-row');

  const block = (reset: boolean) => {
    const machine = createMagicMoveMachine((code, ln) =>
      codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'aurora-x' }, ln),
    );
    const pre = document.createElement('pre');
    pre.className = 'shiki-magic-move-container';
    stage.pane('mm-frame', row).append(pre);
    stage.pane('mm-tag', row).textContent = reset ? 'machine.reset() before each commit' : 'one machine, never reset';
    const renderer = new MagicMoveRenderer(pre, { duration: 1000, stagger: 3 });
    renderer.replace(machine.commit(steps[0]!).current);
    let i = 0;
    return () => {
      i = (i + 1) % steps.length;
      // reset() forgets the previous step, so nothing is matched and everything fades in fresh.
      if (reset) machine.reset();
      const { previous, current } = machine.commit(steps[i]!);
      renderer.replace(previous);
      void renderer.render(current);
    };
  };
  const goKeep = block(false);
  const goReset = block(true);

  stage.say('Reset when the next snippet is a different piece of code: matching it against the last one would only shuffle it.');
  const both = () => (goKeep(), goReset());
  stage.button('Next snippet', { onClick: both });
  stage.every(stage.preview ? 2600 : 3400, both);

  return stage.dispose;
};

export default mount;
