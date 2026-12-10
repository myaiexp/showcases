// A block inside a scaled parent: globalScale tells the renderer how much its measurements are shrunk
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `const a = 10
const b = 20
sum(a, b)`,
  `const b = 20
const a = 10
sum(b, a)`,
];
const SCALE = 0.6;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['vitesse-dark'], langs: ['js'] }));
  const row = stage.pane('mm-row');

  // The parent is shrunk with a CSS transform. getBoundingClientRect() reports the shrunk
  // sizes, so a renderer left at globalScale 1 mis-places the tokens it moves.
  const block = (globalScale: number, name: string) => {
    const machine = createMagicMoveMachine((code, ln) =>
      codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'vitesse-dark' }, ln),
    );
    const cell = stage.pane('mm-cell', row);
    const scaled = stage.pane('mm-frame', cell);
    scaled.style.transform = `scale(${SCALE})`;
    scaled.style.transformOrigin = 'top left';
    scaled.style.width = `${100 / SCALE}%`;
    const pre = document.createElement('pre');
    pre.className = 'shiki-magic-move-container';
    scaled.append(pre);
    stage.pane('mm-tag', cell).textContent = name;
    const renderer = new MagicMoveRenderer(pre, { duration: 1200, globalScale });
    renderer.replace(machine.commit(steps[0]!).current);
    let i = 0;
    return () => {
      i = (i + 1) % steps.length;
      const { previous, current } = machine.commit(steps[i]!);
      renderer.replace(previous);
      void renderer.render(current);
    };
  };
  const goWrong = block(1, 'globalScale: 1 (default)');
  const goRight = block(SCALE, `globalScale: ${SCALE}`);

  stage.say('Both blocks sit in a parent scaled to 60%: only the right one is told, so only it glides straight.');
  const both = () => (goWrong(), goRight());
  stage.button('Swap both', { onClick: both });
  stage.every(stage.preview ? 2600 : 3400, both);

  return stage.dispose;
};

export default mount;
