// getLoadedLanguages and getLoadedThemes: the registry grows as languages are loaded, embedded grammars included
import { createHighlighter, type BundledLanguage, type BundledTheme } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps: [lang: BundledLanguage, theme: BundledTheme][] = [['py', 'nord'], ['html', 'nord'], ['vue', 'one-light'], ['md', 'vesper']];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: [], langs: [] }));
  const list = stage.pane('lr-list');

  const draw = (note: string) => {
    list.replaceChildren();
    for (const name of highlighter.getLoadedLanguages().sort()) {
      list.append(Object.assign(document.createElement('span'), { className: 'lr-lang', textContent: name }));
    }
    for (const name of highlighter.getLoadedThemes()) {
      list.append(Object.assign(document.createElement('span'), { className: 'lr-theme', textContent: name }));
    }
    stage.say(note);
  };
  draw('Nothing loaded yet.');

  stage.play(async () => {
    for (const [lang, theme] of steps) {
      await stage.wait(1400);
      await highlighter.loadLanguage(lang);
      await highlighter.loadTheme(theme);
      draw(`loadLanguage('${lang}') → '${highlighter.resolveLangAlias(lang)}': ${highlighter.getLoadedLanguages().length} languages, ${highlighter.getLoadedThemes().length} themes`);
    }
  });
  return stage.dispose;
};

export default mount;
