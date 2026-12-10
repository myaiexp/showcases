// transformerRenderLineNumber: Each line starts with span.line-number.
import { codeToHtml } from 'shiki';
import { transformerRenderLineNumber } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const a = 1
const b = 2

function sum() {
  return a + b
}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'transformerRenderLineNumber()', tf: () => [transformerRenderLineNumber()] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rln-tag');
  const view = stage.pane('rln-view');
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
    stage.say('Each line starts with span.line-number.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
