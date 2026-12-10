// transformerRenderWhitespace position: Spaces and tabs become span.space and span.tab; the dots are CSS.
import { codeToHtml } from 'shiki';
import { transformerRenderWhitespace } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `function block( ) {
  space( )   
		tab( ) 
}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'position: \'all\'', tf: () => [transformerRenderWhitespace({ position: 'all' })] },
  { label: 'position: \'boundary\'', tf: () => [transformerRenderWhitespace({ position: 'boundary' })] },
  { label: 'position: \'trailing\'', tf: () => [transformerRenderWhitespace({ position: 'trailing' })] },
  { label: 'position: \'leading\'', tf: () => [transformerRenderWhitespace({ position: 'leading' })] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rwp-tag');
  const view = stage.pane('rwp-view');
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
    stage.say('Spaces and tabs become span.space and span.tab; the dots are CSS.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1280 : 1600, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
