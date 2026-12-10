// A textarea laid over Shiki's output: every keystroke is re-highlighted synchronously
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const sample = `interface Point { x: number; y: number }

// Distance between two points
export function dist(a: Point, b: Point) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  return Math.hypot(dx, dy)
}

console.log(dist({ x: 0, y: 0 }, { x: 3, y: 4 })) // 5
`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Type in the editor: the colours follow every keystroke.' });

  // Loaded once up front, so codeToHtml below is synchronous and fast enough for every key.
  const highlighter = stage.own(await createHighlighter({ themes: ['one-dark-pro'], langs: ['ts'] }));

  const editor = stage.pane('le-editor');
  const view = document.createElement('div');
  view.className = 'le-view';
  const input = document.createElement('textarea');
  input.className = 'le-input';
  input.spellcheck = false;
  input.value = stage.preview ? '' : sample;
  editor.append(view, input);

  const render = () => {
    // A trailing newline keeps the last empty line as tall as the textarea's.
    const html = highlighter.codeToHtml(`${input.value}\n`, { lang: 'ts', theme: 'one-dark-pro' });
    stage.show(view, html);
    const lines = input.value.split('\n').length;
    stage.say(`${lines} lines, ${input.value.length} characters, highlighted on every input event`);
  };
  input.addEventListener('input', render, { signal: stage.signal });
  // The highlighted copy scrolls with the textarea.
  input.addEventListener('scroll', () => view.scrollTo(input.scrollLeft, input.scrollTop), { signal: stage.signal });
  render();

  if (stage.preview) {
    // Cards type the sample in, a few characters per tick, then start over.
    const typed = sample.split('\n').slice(2, 9).join('\n');
    let n = 0;
    stage.every(45, () => {
      n = n >= typed.length + 40 ? 0 : n + 2;
      input.value = typed.slice(0, n);
      render();
    });
  }

  return stage.dispose;
};

export default mount;
