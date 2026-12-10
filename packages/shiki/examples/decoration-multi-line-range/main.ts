// one decoration from line A to line B: Shiki wraps the pieces on every line it touches
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `function area(r) {
  const pi = 3.14159
  const sq = r * r
  return pi * sq
}`;
const spans = [
  { label: 'whole function', s: { line: 0, character: 0 }, e: { line: 4, character: 1 } },
  { label: 'the body', s: { line: 1, character: 2 }, e: { line: 3, character: 16 } },
  { label: 'last two statements', s: { line: 2, character: 2 }, e: { line: 3, character: 16 } },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('dm-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + spans.length) % spans.length;
    const mine = ++ticket;
    const { s, e, label } = spans[i]!;
    const html = await codeToHtml(code, { lang: 'js', theme: 'tokyo-night', decorations: [{ start: s, end: e, properties: { class: 'dm-mark' } }] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`${label}: line ${s.line}:${s.character} to line ${e.line}:${e.character}`);
  };
  stage.button('Next range', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
