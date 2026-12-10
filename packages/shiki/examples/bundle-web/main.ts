// shiki/bundle/web: the same API with only web languages; anything else rejects with an error
import { codeToHtml as fullCodeToHtml, bundledLanguagesInfo as fullInfo } from 'shiki';
import { codeToHtml, bundledLanguagesInfo } from 'shiki/bundle/web';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  { lang: 'html', code: '<h1 class="title">Hello</h1>' },
  { lang: 'rust', code: 'fn main() { println!("hi"); }' },
  { lang: 'vue', code: '<template><p>{{ msg }}</p></template>' },
  { lang: 'go', code: 'func main() { fmt.Println("hi") }' },
  { lang: 'css', code: 'h1 { color: tomato }' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const head = stage.pane('bw-head');
  const view = stage.pane('bw-view');
  head.textContent = `web bundle: ${bundledLanguagesInfo.length} languages. full bundle: ${fullInfo.length}.`;
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const { lang, code } = samples[i]!;
    let html = '';
    let error = '';
    try {
      // Typed as the web bundle's languages; the cast lets us try one it does not have.
      html = await codeToHtml(code, { lang: lang as 'html', theme: 'github-dark' });
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      // The full bundle (the main shiki entry) does know the language.
      html = await fullCodeToHtml(code, { lang, theme: 'github-dark' });
    }
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(error ? `shiki/bundle/web rejected '${lang}': ${error} The block shows the full bundle's result.` : `'${lang}' is in the web bundle.`);
    head.dataset.state = error ? 'miss' : 'hit';
    head.textContent = `${lang}: ${error ? 'not in the web bundle' : 'in the web bundle'}   (web ${bundledLanguagesInfo.length} languages, full ${fullInfo.length})`;
  };
  stage.button('Next language', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1500 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
