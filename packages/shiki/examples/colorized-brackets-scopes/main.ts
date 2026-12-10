// scopesAllowList and scopesDenyList: The scope of each token decides whether a bracket counts.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const ok = a < b && b > c
type T = Array<Map<string, number>>
const x = make<Item>()`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'default: < > only in type parameters', tf: () => [transformerColorizedBrackets()] },
  { label: '< > with no scope lists: operators coloured too', tf: () => [transformerColorizedBrackets({ bracketPairs: [{ opener: '<', closer: '>' }] })] },
  { label: 'scopesDenyList: [\'keyword.operator.relational.ts\']', tf: () => [transformerColorizedBrackets({ bracketPairs: [{ opener: '<', closer: '>', scopesDenyList: ['keyword.operator.relational.ts'] }] })] },
];

const base = { lang: 'ts', theme: 'dark-plus' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbs-tag');
  const view = stage.pane('cbs-view');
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
    stage.say('The scope of each token decides whether a bracket counts.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
