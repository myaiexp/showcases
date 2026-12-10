// Notation transformers: classActive options: The classes on pre, code and the line come from the three options.
import { codeToHtml } from 'shiki';
import { transformerNotationHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const a = 1
const b = 2 // [!code highlight]
const c = 3`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'defaults', tf: () => [transformerNotationHighlight()] },
  { label: 'custom class names', tf: () => [transformerNotationHighlight({ classActiveLine: 'mark', classActivePre: 'has-mark', classActiveCode: 'code-mark' })] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nco-tag');
  const view = stage.pane('nco-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(code, { ...base, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    const cls = (e: Element | null) => [...(e?.classList ?? [])].filter((c) => c !== 'shiki' && c !== 'vitesse-dark').join(' ') || '-';
    tag.textContent = `pre: ${cls(view.querySelector('pre'))} | code: ${cls(view.querySelector('code'))} | line 2: ${cls(view.querySelectorAll('.line')[1] ?? null)}`;
    stage.say('The classes on pre, code and the line come from the three options.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
