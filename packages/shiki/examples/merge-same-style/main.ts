// mergeSameStyleTokens joins neighbouring spans with identical styles into one
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [`{
  "name": "demo",
  "tags": ["a", "b", "c"],
  "nested": { "ok": true }
}`, `.btn, .btn:hover, .btn:focus {
  color: white;
  background: #0a84ff;
}`];
const langs = ['json', 'css'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const row = stage.pane('ms-row');
  const cols = [false, true].map((merge) => {
    const col = stage.pane('', row);
    return [merge, stage.pane('mw-label', col), stage.pane('', col)] as const;
  });
  const render = async (i: number) => {
    for (const [merge, label, pane] of cols) {
      const html = await codeToHtml(samples[i]!, { lang: langs[i]!, theme: 'min-dark', mergeSameStyleTokens: merge });
      if (stage.disposed) return;
      stage.show(pane, html);
      label.textContent = `mergeSameStyleTokens: ${merge} → ${pane.querySelectorAll('span.line > span').length} spans`;
    }
  };
  await render(0);
  stage.every(2600, (i) => void render((i + 1) % samples.length));
  stage.say('Same colours on screen, fewer elements on the right.');
  return stage.dispose;
};

export default mount;
