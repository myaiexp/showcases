// A theme whose colours are CSS variables and hsl(): restyle the code from CSS without highlighting again
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `// Shopping list
const items = ['apples', 'bread', 'coffee']
for (const item of items) {
  console.log(\`- \${item}\`)
}
export const count = items.length // 3`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const highlighter = stage.own(await createHighlighter({
    langs: ['javascript'],
    themes: [{
      name: 'css-driven',
      settings: [
        { scope: ['comment'], settings: { foreground: 'rgb(128, 128, 128)' } },
        { scope: ['string'], settings: { foreground: 'var(--code-string)' } },
        { scope: ['keyword', 'storage'], settings: { foreground: 'var(--code-keyword)' } },
        { scope: ['constant.numeric'], settings: { foreground: 'hsl(40 90% 65%)' } },
      ],
      bg: 'var(--code-bg)',
      fg: 'var(--code-fg)',
    }],
  }));
  const box = stage.pane('cc-box');
  stage.show(box, highlighter.codeToHtml(code, { lang: 'javascript', theme: 'css-driven' }));

  let manual = false;
  const hue = (h: number) => {
    box.style.setProperty('--hue', String(Math.round(h)));
    stage.say(`--hue: ${Math.round(h)}: the strings, keywords and background follow it`);
  };
  stage.slider('Hue', { min: 0, max: 360, step: 1, value: 200, onInput: (v) => { manual = true; hue(v); } });
  let t = 0;
  stage.frame((_n, dt) => {
    if (manual) return;
    t += dt;
    hue((200 + t * 40) % 360);
  });
  return stage.dispose;
};

export default mount;
