// Whitespace with your own class names: The class names are options; the look is yours.
import { codeToHtml } from 'shiki';
import { transformerRenderWhitespace } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `if (ok) {
	go( )
		deep( )
}
`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'classSpace: \'ws-dot\', classTab: \'ws-arrow\'', tf: () => [transformerRenderWhitespace({ classSpace: 'ws-dot', classTab: 'ws-arrow' })] },
  { label: 'defaults: space and tab (not styled here)', tf: () => [transformerRenderWhitespace()] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rwc-tag');
  const view = stage.pane('rwc-view');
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
    stage.say('The class names are options; the look is yours.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1600 : 2000, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
