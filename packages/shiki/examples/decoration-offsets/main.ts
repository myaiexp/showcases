// decorations whose start and end are numbers: 0-indexed offsets into the whole code string
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const x = 10
console.log(x)
x += 1`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('do-view');
  const json = stage.pane('do-json');
  let start = 21;
  let end = 24;
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(code, {
      lang: 'ts',
      theme: 'github-dark',
      decorations: [{ start, end, properties: { class: 'do-mark' } }],
    });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    json.textContent = `start: ${start}, end: ${end}  ->  ${JSON.stringify(code.slice(start, end))}`;
    stage.say(`The string has ${code.length} characters; each newline counts as one.`);
  };
  const s = stage.slider('start', { min: 0, max: code.length - 1, step: 1, value: start, onInput: (v) => { start = Math.min(v, end - 1); void paint(); } });
  const e = stage.slider('end', { min: 1, max: code.length, step: 1, value: end, onInput: (v) => { end = Math.max(v, start + 1); void paint(); } });
  void paint();
  stage.every(stage.preview ? 450 : 350, (n) => {
    start = (n * 2) % (code.length - 6);
    end = start + 3 + (n % 4);
    s?.set(start);
    e?.set(end);
    void paint();
  });
  return stage.dispose;
};

export default mount;
