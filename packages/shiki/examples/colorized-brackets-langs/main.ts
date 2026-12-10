// Per-language overrides with langs: Settings under langs are merged over the base config for that language.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const f = (xs) =>
  xs.map((x) => ({ id: [x, (x)] }))`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'lang: ts, with langs: { ts: only ( ) }', tf: () => [transformerColorizedBrackets({ langs: { ts: { bracketPairs: [{ opener: '(', closer: ')' }] } } })], extra: { lang: 'ts' } as const },
  { label: 'lang: js, same transformer', tf: () => [transformerColorizedBrackets({ langs: { ts: { bracketPairs: [{ opener: '(', closer: ')' }] } } })], extra: { lang: 'js' } as const },
];

const base = { lang: 'ts', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbl-tag');
  const view = stage.pane('cbl-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(code, { ...base, ...v.extra, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('Settings under langs are merged over the base config for that language.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1760 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
