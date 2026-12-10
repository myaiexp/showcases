// mergeSameStyleTokens joins neighbouring spans with identical styles into one
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `{
  "name": "demo",
  "tags": ["a", "b", "c"],
  "nested": { "ok": true }
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const row = stage.pane('ms-row');
  for (const merge of [false, true]) {
    const col = stage.pane('', row);
    const label = stage.pane('mw-label', col);
    const pane = stage.pane('', col);
    stage.show(pane, await codeToHtml(code, { lang: 'json', theme: 'min-dark', mergeSameStyleTokens: merge }));
    label.textContent = `mergeSameStyleTokens: ${merge} → ${pane.querySelectorAll('span.line > span').length} spans`;
  }
  stage.say('Same colours on screen, fewer elements on the right.');
  return stage.dispose;
};

export default mount;
