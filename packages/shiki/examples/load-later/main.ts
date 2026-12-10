// Since v1 nothing is loaded implicitly: an unloaded language throws until loadLanguage brings it in
import { createHighlighter, type BundledLanguage, type BundledTheme } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples: [lang: BundledLanguage, theme: BundledTheme, code: string][] = [
  ['python', 'rose-pine', 'def area(r):\n    return 3.14159 * r ** 2\n\nprint(area(2))'],
  ['ruby', 'vitesse-light', '[3, 1, 2].sort.each do |n|\n  puts n * 10\nend'],
  ['go', 'kanagawa-dragon', 'func area(r float64) float64 {\n\treturn math.Pi * r * r\n}'],
  ['haskell', 'solarized-dark', 'area :: Double -> Double\narea r = pi * r ^ 2'],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const out = stage.pane('ll-out');
  // Empty on purpose: no themes, no languages.
  const highlighter = stage.own(await createHighlighter({ themes: [], langs: [] }));

  stage.play(async () => {
    for (const [lang, theme, code] of samples) {
      try {
        highlighter.codeToHtml(code, { lang, theme });
      } catch (err) {
        out.replaceChildren(Object.assign(document.createElement('div'), { className: 'll-error', textContent: String(err) }));
        stage.say(`codeToHtml threw: ${lang} and ${theme} are not loaded yet.`);
      }
      await stage.wait(1500);
      await highlighter.loadLanguage(lang);
      await highlighter.loadTheme(theme);
      stage.show(out, highlighter.codeToHtml(code, { lang, theme }));
      stage.say(`After loadLanguage + loadTheme. Loaded so far: ${highlighter.getLoadedLanguages().length} languages, ${highlighter.getLoadedThemes().join(', ')}`);
      await stage.wait(2500);
    }
  });
  return stage.dispose;
};

export default mount;
