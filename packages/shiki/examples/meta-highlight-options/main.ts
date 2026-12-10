// Meta highlight: className and zeroIndexed: Both variants mark the same lines; only the way of counting differs.
import { codeToHtml } from 'shiki';
import { transformerMetaHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const a = 'first'
const b = 'second'
const c = 'third'
const d = 'fourth'`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: '{0,2} zeroIndexed: true, className: \'marked\'', tf: () => [transformerMetaHighlight({ zeroIndexed: true, className: 'marked' })], extra: { meta: { __raw: '{0,2}' } } as const },
  { label: '{1,3} zeroIndexed: false, className: \'marked\'', tf: () => [transformerMetaHighlight({ className: 'marked' })], extra: { meta: { __raw: '{1,3}' } } as const },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('mho-tag');
  const view = stage.pane('mho-view');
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
    stage.say('Both variants mark the same lines; only the way of counting differs.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
