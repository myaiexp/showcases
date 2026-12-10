// same code through both engines per language: are the HTML strings identical
import { createHighlighter } from 'shiki';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples: Record<string, string> = {
  python: `@cache\ndef fib(n: int) -> int:\n    return n if n < 2 else fib(n - 1) + fib(n - 2)`,
  rust: `fn main() {\n    let v: Vec<u8> = vec![1, 2];\n    println!("{:?}", v);\n}`,
  css: `a:not(.x)::after {\n  content: "\\2192";\n  color: rgb(0 0 0 / 50%);\n}`,
  html: `<div class="a" data-x=1>\n  <!-- hi -->\n  <p>Hello &amp; bye</p>\n</div>`,
  sql: `SELECT u.name, COUNT(*)\nFROM users u\nGROUP BY u.name HAVING COUNT(*) > 1;`,
};
const langs = Object.keys(samples);

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const opts = { themes: ['github-dark'], langs } as const;
  const js = stage.own(await createHighlighter({ ...opts, engine: createJavaScriptRegexEngine() }));
  const onig = stage.own(await createHighlighter({ ...opts, engine: createOnigurumaEngine(import('shiki/wasm')) }));
  const verdict = stage.pane('es-verdict');
  const view = stage.pane('es-view');
  let i = 0;
  const paint = (k: number) => {
    i = (k + langs.length) % langs.length;
    const lang = langs[i]!;
    const a = js.codeToHtml(samples[lang]!, { lang, theme: 'github-dark' });
    const b = onig.codeToHtml(samples[lang]!, { lang, theme: 'github-dark' });
    stage.show(view, a);
    const same = a === b;
    const tokens = (a.match(/<span style/g) ?? []).length;
    verdict.textContent = `${lang}: ${same ? 'identical HTML' : 'different HTML'} from both engines (${tokens} tokens)`;
    verdict.classList.toggle('es-diff', !same);
  };
  stage.select('Language', { options: langs.map((l, n) => ({ value: n, label: l })), onChange: (n) => paint(n) });
  paint(0);
  stage.say('Both highlighters ran; only the left-hand result is drawn.');
  stage.every(stage.preview ? 1400 : 2200, () => paint(i + 1));
  return stage.dispose;
};

export default mount;
