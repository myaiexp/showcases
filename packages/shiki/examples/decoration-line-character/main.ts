// decorations with { line, character } start and end (both 0-indexed) wrap a range in a class
import { codeToHtml, type DecorationItem } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const x = 10
console.log(x)
const y = x * 2`;

const ranges: [number, number, number, number][] = [
  [0, 6, 0, 7],
  [1, 0, 1, 11],
  [2, 10, 2, 15],
  [0, 0, 1, 14],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('dl-view');
  const json = stage.pane('dc-json');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + ranges.length) % ranges.length;
    const mine = ++ticket;
    const [sl, sc, el2, ec] = ranges[i]!;
    const deco: DecorationItem = {
      start: { line: sl, character: sc },
      end: { line: el2, character: ec },
      properties: { class: 'dl-mark' },
    };
    const html = await codeToHtml(code, { lang: 'ts', theme: 'vitesse-dark', decorations: [deco] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    json.textContent = `start: { line: ${sl}, character: ${sc} }\nend:   { line: ${el2}, character: ${ec} }`;
    stage.say('Line and character are 0-indexed; end is exclusive.');
  };
  stage.slider('Range', { min: 0, max: ranges.length - 1, step: 1, value: 0, format: (v) => `#${v + 1}`, onInput: (v) => void paint(v) });
  void paint(0);
  stage.every(stage.preview ? 1300 : 2000, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
