// A TextMate theme as a JavaScript object: scopes mapped to colours and font styles
import { createHighlighter, type ThemeRegistration } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const code = `// Greet everyone on the list
const names = ['Ada', 'Grace', 'Linus']
for (const name of names) {
  if (name.length > 3) console.log(\`Hi, \${name}!\`)
}
export default 42`;

const palettes: Record<string, [bg: string, fg: string, comment: string, str: string, keyword: string, num: string, fn: string]> = {
  Lagoon: ['#0b1e26', '#cfe8ef', '#4f7a87', '#7fe0c4', '#5ab0ff', '#ffb86b', '#e6f75e'],
  Ember: ['#1d1210', '#f3e2d8', '#7d5d52', '#ffcf70', '#ff6a3d', '#ff9fbf', '#ffd2a8'],
  Paper: ['#fbf7ef', '#3a3530', '#a69b8d', '#2e7d32', '#8e24aa', '#c62828', '#1565c0'],
};

/** The theme object: TextMate scopes on the left, styles on the right. */
function makeTheme(name: string): ThemeRegistration {
  const [bg, fg, comment, str, keyword, num, fn] = palettes[name]!;
  return {
    name: `palette-${name.toLowerCase()}`,
    type: name === 'Paper' ? 'light' : 'dark',
    bg,
    fg,
    settings: [
      { scope: ['comment'], settings: { foreground: comment, fontStyle: 'italic' } },
      { scope: ['string', 'string.template'], settings: { foreground: str } },
      { scope: ['keyword', 'storage.type', 'storage.modifier'], settings: { foreground: keyword, fontStyle: 'bold' } },
      { scope: ['constant.numeric'], settings: { foreground: num } },
      { scope: ['entity.name.function', 'support.function'], settings: { foreground: fn } },
      { scope: ['punctuation'], settings: { foreground: comment } },
    ],
  };
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const names = Object.keys(palettes);
  const highlighter = stage.own(await createHighlighter({ themes: names.map(makeTheme), langs: ['js'] }));
  const out = stage.pane();
  const show = (name: string) => {
    stage.show(out, highlighter.codeToHtml(code, { lang: 'js', theme: `palette-${name.toLowerCase()}` }));
    stage.say(`theme: 'palette-${name.toLowerCase()}': six scope rules, everything else in fg`);
  };
  stage.select('Palette', { options: names.map((n) => ({ value: n, label: n })), onChange: show });
  show(names[0]!);
  stage.every(1800, (i) => show(names[(i + 1) % names.length]!));
  return stage.dispose;
};

export default mount;
