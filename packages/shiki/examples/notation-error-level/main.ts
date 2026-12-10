// transformerNotationErrorLevel: Each level is highlighted plus error, warning or info.
import { codeToHtml } from 'shiki';
import { transformerNotationErrorLevel } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `console.log('No errors or warnings')
console.error('Error') // [!code error]
console.warn('Warning') // [!code warning]
console.log('Info') // [!code info]`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'transformerNotationErrorLevel() on', tf: () => [transformerNotationErrorLevel()] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nel-tag');
  const view = stage.pane('nel-view');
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
    stage.say('Each level is highlighted plus error, warning or info.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
