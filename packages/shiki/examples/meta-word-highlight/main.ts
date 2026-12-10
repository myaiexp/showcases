// transformerMetaWordHighlight: Each /word/ in the meta string is highlighted wherever it occurs.
import { codeToHtml } from 'shiki';
import { transformerMetaWordHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const msg = 'Hello World'
console.log(msg)
console.log(msg) // prints Hello World`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'meta: \'/Hello/\'', tf: () => [transformerMetaWordHighlight()], extra: { meta: { __raw: '/Hello/' } } as const },
  { label: 'meta: \'/msg/\'', tf: () => [transformerMetaWordHighlight()], extra: { meta: { __raw: '/msg/' } } as const },
  { label: 'meta: \'/msg/ /World/\'', tf: () => [transformerMetaWordHighlight()], extra: { meta: { __raw: '/msg/ /World/' } } as const },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('mwh-tag');
  const view = stage.pane('mwh-view');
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
    stage.say('Each /word/ in the meta string is highlighted wherever it occurs.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
