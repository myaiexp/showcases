// bracketPairs: Brackets not in a listed pair keep the normal punctuation colour.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const c = { list: [1, [2, 3]] }
const f = (a: number) => ({ v: [a] })
const n = Math.max(...c.list.flat())`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'default pairs', tf: () => [transformerColorizedBrackets()] },
  { label: 'only { }', tf: () => [transformerColorizedBrackets({ bracketPairs: [{ opener: '{', closer: '}' }] })] },
  { label: 'only ( )', tf: () => [transformerColorizedBrackets({ bracketPairs: [{ opener: '(', closer: ')' }] })] },
  { label: 'only [ ]', tf: () => [transformerColorizedBrackets({ bracketPairs: [{ opener: '[', closer: ']' }] })] },
];

const base = { lang: 'ts', theme: 'one-dark-pro' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbp-tag');
  const view = stage.pane('cbp-view');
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
    stage.say('Brackets not in a listed pair keep the normal punctuation colour.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
