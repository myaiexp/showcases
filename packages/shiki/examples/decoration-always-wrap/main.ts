// alwaysWrap: a one-token decoration normally decorates the token span itself; true adds a wrapper
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const total = 42
console.log(total)`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('aw-view');
  const out = stage.pane('aw-out');
  let wrap = false;
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(code, {
      lang: 'js',
      theme: 'vitesse-dark',
      decorations: [{ start: { line: 0, character: 6 }, end: { line: 0, character: 11 }, properties: { class: 'aw-mark' }, alwaysWrap: wrap }],
    });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    // Print the first line's markup around the decorated word.
    const line = (view.querySelector('.line')?.innerHTML ?? '').replace(/ style="[^"]*"/g, '');
    const at = line.indexOf('aw-mark');
    out.textContent = `alwaysWrap: ${wrap}\n` + line.slice(Math.max(0, at - 14), at + 120);
    stage.say(wrap ? 'A new span.aw-mark wraps the token span.' : 'The class went straight onto the token span.');
  };
  const t = stage.toggle('alwaysWrap', { checked: wrap, onChange: (v) => { wrap = v; void paint(); } });
  void paint();
  stage.every(1800, () => { wrap = !wrap; t?.set(wrap); void paint(); });
  return stage.dispose;
};

export default mount;
