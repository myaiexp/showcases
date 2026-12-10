// Template delimiters in Jinja: Opener and closer can be two characters long in the built-in jinja config.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `{% for u in users %}
  <li>{{ u.name }} {{ u.ids[0] }}</li>
{% endfor %}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'lang: jinja', tf: () => [transformerColorizedBrackets()], extra: { lang: 'jinja' } as const },
  { label: 'lang: html (no pairs by default)', tf: () => [transformerColorizedBrackets()], extra: { lang: 'html' } as const },
];

const base = { lang: 'jinja', theme: 'dark-plus' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbj-tag');
  const view = stage.pane('cbj-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(code, { ...base, ...v.extra, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('Opener and closer can be two characters long in the built-in jinja config.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1760 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
