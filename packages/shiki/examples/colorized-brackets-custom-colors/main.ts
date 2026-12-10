// Custom bracket colours: The last colour in each list marks the unexpected bracket.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const g = [[1, [2, [3]]], { a: 1 }]
const h = (1 + (2 * (3)))
const oops = (1 + 2))`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'dark-plus defaults', tf: () => [transformerColorizedBrackets()] },
  { label: '[\'goldenrod\', \'blueviolet\', \'dodgerblue\', \'crimson\']', tf: () => [transformerColorizedBrackets({ themes: { 'dark-plus': ['goldenrod', 'blueviolet', 'dodgerblue', 'crimson'] } })] },
  { label: '[\'#ff6b6b\', \'#feca57\', \'#48dbfb\', \'white\']', tf: () => [transformerColorizedBrackets({ themes: { 'dark-plus': ['#ff6b6b', '#feca57', '#48dbfb', 'white'] } })] },
];

const base = { lang: 'ts', theme: 'dark-plus' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbcc-tag');
  const view = stage.pane('cbcc-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(code, { ...base, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('The last colour in each list marks the unexpected bracket.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
