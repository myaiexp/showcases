// transformerMetaHighlight: Line numbers come from the meta string, not from the code.
import { codeToHtml } from 'shiki';
import { transformerMetaHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `console.log('1')
console.log('2')
console.log('3')
console.log('4')`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'meta: \'{1,3-4}\'', tf: () => [transformerMetaHighlight()], extra: { meta: { __raw: '{1,3-4}' } } as const },
  { label: 'meta: \'{2}\'', tf: () => [transformerMetaHighlight()], extra: { meta: { __raw: '{2}' } } as const },
  { label: 'meta: \'{1-2,4}\'', tf: () => [transformerMetaHighlight()], extra: { meta: { __raw: '{1-2,4}' } } as const },
  { label: 'no meta', tf: () => [transformerMetaHighlight()] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('mh-tag');
  const view = stage.pane('mh-view');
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
    stage.say('Line numbers come from the meta string, not from the code.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
