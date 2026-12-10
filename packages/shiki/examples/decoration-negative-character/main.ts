// character: -1 is the line end, -2 one before it, and so on; start 0 / end -1 is the whole line
import { codeToHtml, type DecorationItem } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const x = 10
console.log(x)
return x + 1`;
const ends = [-1, -2, -4, -6];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('dn-view');
  const json = stage.pane('dn-json');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + ends.length) % ends.length;
    const mine = ++ticket;
    const items: DecorationItem[] = [0, 1, 2].map((line) => ({
      start: { line, character: 0 },
      end: { line, character: ends[i]! },
      properties: { class: 'dn-mark' },
    }));
    const html = await codeToHtml(code, { lang: 'ts', theme: 'nord', decorations: items });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    json.textContent = `start: { line, character: 0 }   end: { line, character: ${ends[i]} }`;
    stage.say('Negative characters are relative to each line, so one rule covers lines of any length.');
  };
  stage.select('end.character', { options: ends.map((v, n) => ({ value: n, label: String(v) })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1100 : 1800, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
