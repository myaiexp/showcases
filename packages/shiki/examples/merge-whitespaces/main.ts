// mergeWhitespaces: true (default), false or 'never' changes how spaces are split into spans
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = ['    if ( ready )   start ( )  ', '  let   total =  a  +  b ;', '\treturn  [ 1,  2 ]  '];
const modes = [true, false, 'never'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const panes = modes.map((mode) => {
    const label = stage.pane('mw-label');
    label.textContent = `mergeWhitespaces: ${JSON.stringify(mode)}`;
    return [mode, label, stage.pane()] as const;
  });
  const render = async (code: string) => {
    for (const [mode, label, pane] of panes) {
      const html = await codeToHtml(code, { lang: 'js', theme: 'slack-dark', mergeWhitespaces: mode });
      if (stage.disposed) return;
      stage.show(pane, html);
      label.textContent = `mergeWhitespaces: ${JSON.stringify(mode)}  → ${pane.querySelectorAll('span.line > span').length} spans`;
    }
  };
  await render(samples[0]!);
  stage.every(2400, (i) => void render(samples[(i + 1) % samples.length]!));
  stage.say('Dashed boxes are the token spans.');
  return stage.dispose;
};

export default mount;
