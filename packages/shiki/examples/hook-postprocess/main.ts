// postprocess gets the final HTML string (codeToHtml only, not codeToHast) and returns a new one
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [`SELECT name, age\nFROM users\nWHERE age > 30\nORDER BY name;`, `<ul class="menu">\n  <li>Home</li>\n  <li>About</li>\n</ul>`, `{\n  "name": "shiki",\n  "version": "4.6.1"\n}`];
const langs = ['sql', 'html', 'json'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('hpp-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const chrome: ShikiTransformer = {
      name: 'window-chrome',
      postprocess(html) {
        const bar = `<div class="hpp-bar"><i></i><i></i><i></i><span>${langs[i]} · ${html.length} chars of HTML</span></div>`;
        return `<div class="hpp-window">${bar}${html}</div>`;
      },
    };
    const html = await codeToHtml(samples[i]!, { lang: langs[i]!, theme: 'rose-pine', transformers: [chrome] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say('The title bar was added by string concatenation around the HTML Shiki produced.');
  };
  stage.button('Next', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2000, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
