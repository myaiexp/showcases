// Identifiers that the text diff cannot pair still glide when enhanceMatching finds them by content
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `function init() {
  const config = load()
  start(config)
}`,
  `async function boot() {
  const config = await load()
  if (!config) return
  start(config)
}`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['material-theme-ocean'], langs: ['js'] }));
  const row = stage.pane('mm-row');

  const block = (enhanceMatching: boolean) => {
    const machine = createMagicMoveMachine(
      (code, ln) => codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'material-theme-ocean' }, ln),
      { enhanceMatching },
    );
    const pre = document.createElement('pre');
    pre.className = 'shiki-magic-move-container';
    stage.pane('mm-frame', row).append(pre);
    stage.pane('mm-tag', row).textContent = `enhanceMatching: ${enhanceMatching}`;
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
  const goPlain = block(false);
  const goEnhanced = block(true);

  stage.say('Words of three or more characters left unmatched by the diff, like "config", are paired by content when it is on.');
  const both = () => (goPlain(), goEnhanced());
  stage.button('Rewrite', { onClick: both });
  stage.every(stage.preview ? 2600 : 3400, both);

  return stage.dispose;
};

export default mount;
