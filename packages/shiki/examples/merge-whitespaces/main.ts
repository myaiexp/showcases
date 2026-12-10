// mergeWhitespaces: true (default), false or 'never' changes how spaces are split into spans
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `    if ( ready )   start ( )  `;
const modes = [true, false, 'never'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const panes = modes.map((mode) => {
    const label = stage.pane('mw-label');
    label.textContent = `mergeWhitespaces: ${JSON.stringify(mode)}`;
    return [mode, label, stage.pane()] as const;
  });
  for (const [mode, label, pane] of panes) {
    stage.show(pane, await codeToHtml(code, { lang: 'js', theme: 'slack-dark', mergeWhitespaces: mode }));
    label.textContent += `  → ${pane.querySelectorAll('span.line > span').length} spans`;
  }
  stage.say('Dashed boxes are the token spans.');
  return stage.dispose;
};

export default mount;
