// transformerColorizedBrackets: Square, curly, round and type-parameter angle brackets are coloured per depth.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `function sum(xs: Array<number>) {
  const m = [[1, 2], [3, [4]]]
  return xs.map((x) => (x * (2 + 1)))
}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'transformerColorizedBrackets()', tf: () => [transformerColorizedBrackets()] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'ts', theme: 'dark-plus' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbd-tag');
  const view = stage.pane('cbd-view');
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
    stage.say('Square, curly, round and type-parameter angle brackets are coloured per depth.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
