// transformerRenderIndentGuides: Each indentation step is a span.indent.
import { codeToHtml } from 'shiki';
import { transformerRenderIndentGuides } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `function func() {
  console.log(1);

  for (const i of []) {
    console.log(2);

    if (i) {
      console.log(3);
    }
  }
}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'transformerRenderIndentGuides()', tf: () => [transformerRenderIndentGuides()] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const tag = stage.pane('rig-tag');
  const view = stage.pane('rig-view');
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
    stage.say('Each indentation step is a span.indent.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
