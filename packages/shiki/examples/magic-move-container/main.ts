// Switching between a short and a tall snippet in two themes: the box resizes and recolours with the code
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const versions = [
  { theme: 'github-dark', code: `const n = 3` },
  {
    theme: 'github-light',
    code: `const n = 3
const m = n * 2
const big = m > 5
export { n, m, big }`,
  },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: ['github-dark', 'github-light'], langs: ['js'] }));
  // The theme goes with the tokens, so each commit carries its own background (`bg`) and foreground.
  const machine = createMagicMoveMachine((code, ln) => {
    const theme = versions.find((v) => v.code === code)!.theme;
    return codeToKeyedTokens(highlighter, code, { lang: 'js', theme }, ln);
  });
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);

  // animateContainer glides the box between sizes; containerStyle copies the theme's colours onto it.
  const renderer = new MagicMoveRenderer(pre, { duration: 900, animateContainer: true, containerStyle: true, stagger: 2 });
  renderer.replace(machine.commit(versions[0]!.code).current);

  let i = 0;
  const go = () => {
    i = (i + 1) % versions.length;
    const { previous, current } = machine.commit(versions[i]!.code);
    renderer.replace(previous);
    void renderer.render(current);
  };
  stage.say('The box itself is animated: it grows to fit four lines and swaps its background with the theme.');
  stage.toggle('animateContainer', {
    checked: true,
    onChange: (on) => (renderer.options.animateContainer = on),
  });
  stage.toggle('containerStyle', {
    checked: true,
    onChange: (on) => (renderer.options.containerStyle = on),
  });
  stage.button('Switch', { onClick: go });
  stage.every(stage.preview ? 2800 : 3600, go);

  return stage.dispose;
};

export default mount;
