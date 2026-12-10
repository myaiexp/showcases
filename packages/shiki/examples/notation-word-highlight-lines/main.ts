// Word highlight limited to a number of lines: The last number counts lines below the comment.
import { codeToHtml } from 'shiki';
import { transformerNotationWordHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';



// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'word:Hello (no limit)', tf: () => [transformerNotationWordHighlight()], code: `// [!code word:Hello]
log('Hello')
log('Hello again')
log('Hello once more')
log('bye')` },
  { label: 'word:Hello:1', tf: () => [transformerNotationWordHighlight()], code: `// [!code word:Hello:1]
log('Hello')
log('Hello again')
log('Hello once more')
log('bye')` },
  { label: 'word:Hello:2', tf: () => [transformerNotationWordHighlight()], code: `// [!code word:Hello:2]
log('Hello')
log('Hello again')
log('Hello once more')
log('bye')` },
];

const base = { lang: 'js', theme: 'tokyo-night' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nwhl-tag');
  const view = stage.pane('nwhl-view');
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
    stage.say('The last number counts lines below the comment.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
