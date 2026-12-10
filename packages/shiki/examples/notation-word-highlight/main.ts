// transformerNotationWordHighlight: Every occurrence of the word after the comment is wrapped in a span.highlighted-word.
import { codeToHtml } from 'shiki';
import { transformerNotationWordHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';



// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'word:Hello', tf: () => [transformerNotationWordHighlight()], code: `// [!code word:Hello]
const message = 'Hello World'
console.log(message) // prints Hello World` },
  { label: 'word:message', tf: () => [transformerNotationWordHighlight()], code: `// [!code word:message]
const message = 'Hello World'
console.log(message) // prints Hello World` },
  { label: 'no transformer', tf: () => [], code: `// [!code word:message]
const message = 'Hello World'
console.log(message) // prints Hello World` },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nwh-tag');
  const view = stage.pane('nwh-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(v.code, { lang: 'js', theme: 'vitesse-dark', transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('Every occurrence of the word after the comment is wrapped in a span.highlighted-word.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
