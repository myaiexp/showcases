// Highlight a range of lines with a count: The number after the colon is how many lines get the class.
import { codeToHtml } from 'shiki';
import { transformerNotationHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';



// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: '// [!code highlight:3]', tf: () => [transformerNotationHighlight()], code: `// [!code highlight:3]
console.log('one')
console.log('two')
console.log('three')
console.log('four')` },
  { label: '// [!code highlight:1]', tf: () => [transformerNotationHighlight()], code: `console.log('one')
// [!code highlight:1]
console.log('two')
console.log('three')
console.log('four')` },
  { label: '// [!code highlight:2]', tf: () => [transformerNotationHighlight()], code: `console.log('one')
console.log('two')
// [!code highlight:2]
console.log('three')
console.log('four')` },
];

const base = { lang: 'js', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nhr-tag');
  const view = stage.pane('nhr-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(v.code, { ...base, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('The number after the colon is how many lines get the class.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
