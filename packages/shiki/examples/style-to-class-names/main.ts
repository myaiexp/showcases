// classPrefix / classSuffix / classReplacer change the generated names; the registry lists what was made
import { codeToHtml } from 'shiki';
import { transformerStyleToClass } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = "const total = add(1, 2)";
const variants = [
  { label: 'defaults', make: () => transformerStyleToClass() },
  { label: "classPrefix: 'tok-'", make: () => transformerStyleToClass({ classPrefix: 'tok-' }) },
  { label: "classPrefix: 't-', classSuffix: '-v1'", make: () => transformerStyleToClass({ classPrefix: 't-', classSuffix: '-v1' }) },
  { label: 'classReplacer: shorten to 4 chars', make: () => transformerStyleToClass({ classReplacer: (c) => `c${c.slice(-4)}` }) },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('sn-tag');
  const view = stage.pane('sn-view');
  const rules = stage.pane('sn-rules');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const toClass = v.make();
    const html = await codeToHtml(code, { lang: 'js', theme: 'dracula', transformers: [toClass] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    const first = [...toClass.getClassRegistry().entries()].slice(0, 4);
    rules.textContent = first.map(([name, style]) => `.${name} { ${typeof style === 'string' ? style : Object.entries(style).map(([a, b]) => `${a}: ${b}`).join('; ')} }`).join('\n');
    stage.say('The class names are hashes of the style; the options only dress them.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1500 : 2300, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
