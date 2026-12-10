// Indent guides with the indent option: indent is the width of one level in spaces.
import { codeToHtml } from 'shiki';
import { transformerRenderIndentGuides } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `def walk(node):
    if node:
        for child in node.kids:
            visit(child)
            if child.kids:
                walk(child)`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'indent: 4', tf: () => [transformerRenderIndentGuides({ indent: 4 })] },
  { label: 'indent: 2 (default)', tf: () => [transformerRenderIndentGuides()] },
  { label: 'indent: false', tf: () => [transformerRenderIndentGuides({ indent: false })] },
];

const base = { lang: 'python', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const tag = stage.pane('rigs-tag');
  const view = stage.pane('rigs-view');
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
    stage.say('indent is the width of one level in spaces.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
