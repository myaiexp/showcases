// transformerRemoveNotationEscape: The escaped line is not a diff line, only text.
import { codeToHtml } from 'shiki';
import { transformerNotationDiff, transformerRemoveNotationEscape } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `log('real') // [!code ++]
log('text') // [\\!code ++]`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'diff only: the escaped notation stays as written', tf: () => [transformerNotationDiff()] },
  { label: 'diff + remove escape: the backslash is gone', tf: () => [transformerNotationDiff(), transformerRemoveNotationEscape()] },
];

const base = { lang: 'js', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rne-tag');
  const view = stage.pane('rne-view');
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
    stage.say('The escaped line is not a diff line, only text.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
