// transformerNotationFocus: Lines without the focused class are blurred by CSS.
import { codeToHtml } from 'shiki';
import { transformerNotationFocus } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';



// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'focus on line 2', tf: () => [transformerNotationFocus()], code: `const a = fetchA()
const b = fetchB() // [!code focus]
const c = fetchC()
console.log(a, b, c)` },
  { label: 'focus on line 4', tf: () => [transformerNotationFocus()], code: `const a = fetchA()
const b = fetchB()
const c = fetchC()
console.log(a, b, c) // [!code focus]` },
  { label: 'no transformer', tf: () => [], code: `const a = fetchA()
const b = fetchB()
const c = fetchC()
console.log(a, b, c) // [!code focus]` },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nf-tag');
  const view = stage.pane('nf-view');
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
    stage.say('Lines without the focused class are blurred by CSS.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
