// The same greeting in 24 languages, each grammar loaded the first time its block is highlighted
import { bundledLanguagesInfo, codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { snippets } from './snippets.ts';
import './style.css';

const theme = 'github-dark-dimmed';
const nameOf = (id: string) => bundledLanguagesInfo.find((l) => l.id === id)?.name ?? id;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });

  if (stage.preview) {
    // Cards show one language at a time.
    const tile = stage.pane('pg-tile');
    stage.play(async () => {
      for (let i = 0; ; i = (i + 1) % snippets.length) {
        const [lang, code] = snippets[i]!;
        const html = await codeToHtml(code, { lang, theme });
        stage.show(tile, html);
        tile.dataset['lang'] = nameOf(lang);
        await stage.wait(1500);
      }
    });
    return stage.dispose;
  }

  const grid = stage.pane('pg-grid');
  const started = performance.now();
  // All 24 at once: the shorthand loads each grammar in parallel and caches it.
  const htmls = await Promise.all(snippets.map(([lang, code]) => codeToHtml(code, { lang, theme })));
  if (stage.disposed) return stage.dispose;
  htmls.forEach((html, i) => {
    const tile = stage.pane('pg-tile', grid);
    tile.dataset['lang'] = nameOf(snippets[i]![0]);
    stage.show(tile, html);
  });
  stage.say(`${snippets.length} languages highlighted in ${Math.round(performance.now() - started)} ms, grammars included (${bundledLanguagesInfo.length} are bundled).`);

  return stage.dispose;
};

export default mount;
