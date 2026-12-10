// A theme in VS Code's own JSON shape: `colors` plus `tokenColors`, loaded as-is
import { createHighlighter, type ThemeRegistration } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// What a VS Code color theme JSON file contains, parsed.
const vscodeTheme = {
  name: 'Midnight Mint',
  type: 'dark',
  colors: {
    'editor.background': '#10151c',
    'editor.foreground': '#c8d3dc',
  },
  tokenColors: [
    { name: 'Comments', scope: 'comment', settings: { foreground: '#566a7a', fontStyle: 'italic' } },
    { name: 'Strings', scope: 'string', settings: { foreground: '#8ff0c3' } },
    { name: 'Keywords', scope: ['keyword', 'storage'], settings: { foreground: '#ff8fa3' } },
    { name: 'Functions', scope: 'entity.name.function', settings: { foreground: '#7cc7ff', fontStyle: 'bold' } },
    { name: 'Numbers', scope: 'constant.numeric', settings: { foreground: '#ffd479' } },
  ],
} satisfies ThemeRegistration;

const code = `# Fibonacci, iteratively
def fib(n: int) -> int:
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print([fib(i) for i in range(10)])`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: [], langs: ['python'] }));
  await highlighter.loadTheme(vscodeTheme);
  const out = stage.pane();
  stage.show(out, highlighter.codeToHtml(code, { lang: 'python', theme: 'Midnight Mint' }));
  const resolved = highlighter.getTheme('Midnight Mint');
  stage.say(`Resolved: bg ${resolved.bg}, fg ${resolved.fg}, ${resolved.settings.length} settings from tokenColors`);

  if (stage.preview) {
    // Cards step a highlight through the five rules.
    const rules = vscodeTheme.tokenColors;
    stage.every(1100, (i) => {
      const rule = rules[i % rules.length]!;
      out.querySelectorAll<HTMLElement>('span.line > span').forEach((s) => {
        s.style.opacity = s.style.color.length && s.getAttribute('style')?.toLowerCase().includes(rule.settings.foreground) ? '1' : '0.3';
      });
    });
  }
  return stage.dispose;
};

export default mount;
