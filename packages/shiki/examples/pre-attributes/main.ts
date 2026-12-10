// rootStyle, tabindex, data and meta: what ends up on the <pre> Shiki returns
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = 'const answer = 42';
const variants = [
  {},
  { rootStyle: 'background: linear-gradient(90deg, #232946, #3d1f4f); padding: 18px' },
  { rootStyle: false as const },
  { tabindex: false as const },
  { data: { lang: 'js', lines: 1 } },
  { meta: { title: 'answer.js', _hidden: 'skipped' } },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const out = stage.pane();
  const attrs = stage.pane('pa-attrs');

  const show = async (i: number) => {
    const extra = variants[i % variants.length]!;
    const html = await codeToHtml(code, { lang: 'js', theme: 'poimandres', ...extra });
    if (stage.disposed) return;
    stage.show(out, html);
    const pre = out.querySelector('pre')!;
    attrs.textContent = `options: ${JSON.stringify(extra)}\n<pre ${[...pre.attributes].map((a) => `${a.name}="${a.value}"`).join('\n     ')}>`;
  };
  stage.select('Options', { options: variants.map((v, n) => ({ value: n, label: JSON.stringify(v) })), onChange: (n) => void show(n) });
  await show(0);
  stage.every(stage.preview ? 1800 : 3000, (i) => void show(i + 1));
  return stage.dispose;
};

export default mount;
