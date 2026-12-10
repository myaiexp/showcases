// many decorations in one array, including one nested inside another: editor-style diagnostics
import { codeToHtml, type DecorationItem } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const user = getUser(id)
const name: number = user.name
if (user = null) return
console.log(nmae)`;

const at = (line: number, a: number, b: number, cls: string): DecorationItem => ({
  start: { line, character: a },
  end: { line, character: b },
  properties: { class: cls },
});
// Nested: the inner range sits fully inside the error range.
const all: DecorationItem[] = [
  at(1, 12, 18, 'dd-error'),
  at(1, 13, 17, 'dd-inner'),
  at(2, 4, 15, 'dd-warn'),
  at(3, 12, 16, 'dd-error'),
  at(0, 13, 20, 'dd-info'),
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('dd-view');
  let shown = 0;
  let ticket = 0;
  const paint = async (n: number) => {
    shown = n;
    const mine = ++ticket;
    const html = await codeToHtml(code, { lang: 'ts', theme: 'dark-plus', decorations: all.slice(0, n) });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`${n} of ${all.length} decorations applied.`);
  };
  stage.slider('Decorations', { min: 0, max: all.length, step: 1, value: all.length, onInput: (v) => void paint(v) });
  void paint(all.length);
  stage.every(stage.preview ? 900 : 1400, () => void paint((shown + 1) % (all.length + 1)));
  return stage.dispose;
};

export default mount;
