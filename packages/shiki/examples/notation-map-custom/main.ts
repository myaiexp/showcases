// transformerNotationMap with your own notations: Notation names are the keys of classMap; the values are the classes.
import { codeToHtml } from 'shiki';
import { transformerNotationMap } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const tasks = [] // [!code done]
add('write docs') // [!code todo]
add('ship it') // [!code todo:1]
render(tasks) // [!code done]`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'classMap: { todo, done }', tf: () => [transformerNotationMap({ classMap: { todo: 'todo', done: ['done', 'struck'] }, classActivePre: 'has-notes' })] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nmc-tag');
  const view = stage.pane('nmc-view');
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
    stage.say('Notation names are the keys of classMap; the values are the classes.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
