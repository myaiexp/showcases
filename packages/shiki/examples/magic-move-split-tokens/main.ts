// A renamed variable animates as a whole word or as two pieces, depending on splitTokens
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `const user = getUser(id)
render(user)
save(user)`,
  `const userList = getUserList(id)
render(userList)
save(userList)`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['night-owl'], langs: ['js'] }));
  const row = stage.pane('mm-row');

  // Same code, same steps: only the differ option changes between the blocks.
  const block = (splitTokens: boolean) => {
    const machine = createMagicMoveMachine(
      (code, ln) => codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'night-owl' }, ln),
      { splitTokens },
    );
    const pre = document.createElement('pre');
    pre.className = 'shiki-magic-move-container';
    stage.pane('mm-frame', row).append(pre);
    stage.pane('mm-tag', row).textContent = `splitTokens: ${splitTokens}`;
    const renderer = new MagicMoveRenderer(pre, { duration: 1100, stagger: 3 });
    renderer.replace(machine.commit(steps[0]!).current);
    let i = 0;
    return () => {
      i = (i + 1) % steps.length;
      const { previous, current } = machine.commit(steps[i]!);
      renderer.replace(previous);
      void renderer.render(current);
    };
  };
  const goWhole = block(false);
  const goSplit = block(true);

  stage.say('With splitTokens the shared "user" stays put and only "List" fades in; without it the whole word is replaced.');
  const both = () => (goWhole(), goSplit());
  stage.button('Rename', { onClick: both });
  stage.every(stage.preview ? 2600 : 3400, both);

  return stage.dispose;
};

export default mount;
