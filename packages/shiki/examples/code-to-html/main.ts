// The shorthand: one async call from a string of code to highlighted HTML
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const samples: Record<string, string> = {
  javascript: `const greet = (name) => \`Hello, \${name}!\`\nconsole.log(greet('Shiki'))`,
  python: `def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("Shiki"))`,
  rust: `fn greet(name: &str) -> String {\n    format!("Hello, {name}!")\n}`,
  css: `.card:hover {\n  transform: scale(1.02);\n  color: oklch(70% 0.2 250);\n}`,
};
const themes = ['vitesse-dark', 'nord', 'github-light', 'dracula', 'min-light', 'houston'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const out = stage.pane();
  let lang = 'javascript';
  let theme = themes[0]!;

  const render = async () => {
    const html = await codeToHtml(samples[lang]!, { lang, theme });
    if (!stage.disposed) stage.show(out, html);
    stage.say(`await codeToHtml(code, { lang: '${lang}', theme: '${theme}' })`);
  };

  stage.select('lang', { options: Object.keys(samples).map((l) => ({ value: l, label: l })), onChange: (l) => { lang = l; void render(); } });
  stage.select('theme', { options: themes.map((t) => ({ value: t, label: t })), onChange: (t) => { theme = t; void render(); } });
  await render();
  if (stage.preview) {
    stage.every(1500, (i) => {
      lang = Object.keys(samples)[(i + 1) % 4]!;
      theme = themes[(i + 1) % themes.length]!;
      void render();
    });
  }
  return stage.dispose;
};

export default mount;
