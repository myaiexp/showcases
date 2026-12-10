// Indent guides sized by the meta string: this.options.meta.__raw can carry {indent:N}.
import { codeToHtml } from 'shiki';
import { transformerRenderIndentGuides } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `def walk(node):
    if node:
        for child in node.kids:
            visit(child)`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'meta __raw: \'{indent:4}\'', tf: () => [transformerRenderIndentGuides()], extra: { meta: { __raw: '{indent:4}' } } as const },
  { label: 'meta __raw: \'{indent:2}\'', tf: () => [transformerRenderIndentGuides()], extra: { meta: { __raw: '{indent:2}' } } as const },
  { label: 'meta __raw: \'{indent:false}\'', tf: () => [transformerRenderIndentGuides()], extra: { meta: { __raw: '{indent:false}' } } as const },
];

const base = { lang: 'python', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rigm-tag');
  const view = stage.pane('rigm-view');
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
    stage.say('this.options.meta.__raw can carry {indent:N}.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
