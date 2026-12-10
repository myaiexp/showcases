// Line numbers from any start: classLineNumber: 'gutter' renames the class; start sets the first number.
import { codeToHtml } from 'shiki';
import { transformerRenderLineNumber } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `if (user.isAdmin) {
  grant(user)
} else {
  deny(user)
}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'start: 1', tf: () => [transformerRenderLineNumber({ classLineNumber: "gutter" })] },
  { label: 'start: 42', tf: () => [transformerRenderLineNumber({ start: 42, classLineNumber: 'gutter' })] },
  { label: 'start: 118', tf: () => [transformerRenderLineNumber({ start: 118, classLineNumber: 'gutter' })] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('rlns-tag');
  const view = stage.pane('rlns-view');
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
    stage.say('classLineNumber: \'gutter\' renames the class; start sets the first number.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
