// Remove comments but keep their lines: The line numbers show which lines are gone.
import { codeToHtml } from 'shiki';
import { transformerRemoveComments, transformerRenderLineNumber } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `// setup
const x = 1
// compute
const y = x * 2
// done
export { y }`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'removeEmptyLines: true (default)', tf: () => [transformerRemoveComments(), transformerRenderLineNumber()], extra: { includeExplanation: true } as const },
  { label: 'removeEmptyLines: false', tf: () => [transformerRemoveComments({ removeEmptyLines: false }), transformerRenderLineNumber()], extra: { includeExplanation: true } as const },
];

const base = { lang: 'js', theme: 'nord' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rcel-tag');
  const view = stage.pane('rcel-view');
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
    stage.say('The line numbers show which lines are gone.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
