// transformerCompactLineOptions: Line numbers are 1-based; the classes list is added with addClassToHast.
import { codeToHtml } from 'shiki';
import { transformerCompactLineOptions } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `let total = 0
for (const n of nums) {
  total += n
}
return total`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: '[{ line: 2, classes: [\'hot\'] }]', tf: () => [transformerCompactLineOptions([{ line: 2, classes: ['hot'] }])] },
  { label: '[{ line: 1, classes: [\'hot\', \'under\'] }, { line: 4, classes: [\'edge\'] }]', tf: () => [transformerCompactLineOptions([{ line: 1, classes: ['hot', 'under'] }, { line: 4, classes: ['edge'] }])] },
  { label: '[]', tf: () => [transformerCompactLineOptions([])] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('clo-tag');
  const view = stage.pane('clo-view');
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
    stage.say('Line numbers are 1-based; the classes list is added with addClassToHast.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
