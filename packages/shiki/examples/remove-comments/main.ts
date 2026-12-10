// transformerRemoveComments: Needs includeExplanation: true; without it the transformer throws.
import { codeToHtml } from 'shiki';
import { transformerRemoveComments } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `// This is a comment
const x = 1 // Inline comment
/* Block comment */
const y = 2

// Another comment`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'transformerRemoveComments()', tf: () => [transformerRemoveComments()], extra: { includeExplanation: true } as const },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'nord' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rc-tag');
  const view = stage.pane('rc-view');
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
    stage.say('Needs includeExplanation: true; without it the transformer throws.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
