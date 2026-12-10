// Meta word highlight with a class name: className is the only thing that changes.
import { codeToHtml } from 'shiki';
import { transformerMetaWordHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const r = await fetch('/api/users')
const u = await fetch('/api/users/1')`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'className: \'hit\'', tf: () => [transformerMetaWordHighlight({ className: 'hit' })], extra: { meta: { __raw: '/fetch/' } } as const },
  { label: "className: 'path', meta /\\/api\\//", tf: () => [transformerMetaWordHighlight({ className: 'path' })], extra: { meta: { __raw: '/\\/api\\//' } } as const },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('mwhc-tag');
  const view = stage.pane('mwhc-view');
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
    stage.say('className is the only thing that changes.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
