// two highlighters, one per regex engine, tokenize the same text and are timed with performance.now
import { createHighlighter } from 'shiki';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const unit = `export async function load<T>(url: string, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    const res = await get(url, { headers: { 'x-try': String(i) } })
    if (res.ok) return (await res.json()) as T // done
  }
  throw new Error(\`failed after \${retries} tries\`)
}
`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  // Both highlighters load the same grammar and theme; only the engine differs.
  const js = stage.own(await createHighlighter({ langs: ['ts'], themes: ['nord'], engine: createJavaScriptRegexEngine() }));
  const onig = stage.own(await createHighlighter({ langs: ['ts'], themes: ['nord'], engine: createOnigurumaEngine(import('shiki/wasm')) }));
  const rows = (['JavaScript RegExp', 'Oniguruma (WASM)'] as const).map((name) => {
    const row = stage.pane('et-row');
    const label = document.createElement('div');
    label.className = 'et-name';
    const bar = document.createElement('div');
    bar.className = 'et-bar';
    const fill = document.createElement('i');
    bar.append(fill);
    row.append(label, bar);
    label.textContent = name;
    return { label, fill, name };
  });

  const time = (h: typeof js, text: string) => {
    const t0 = performance.now();
    h.codeToTokensBase(text, { lang: 'ts', theme: 'nord' });
    return performance.now() - t0;
  };
  let copies = stage.preview ? 6 : 20;
  const run = () => {
    const text = unit.repeat(copies);
    const ms = [time(js, text), time(onig, text)];
    const max = Math.max(...ms);
    rows.forEach((r, i) => {
      r.fill.style.width = `${(ms[i]! / max) * 100}%`;
      r.label.textContent = `${r.name}: ${ms[i]!.toFixed(1)} ms`;
    });
    stage.say(`${copies * 7} lines tokenized by each engine. The first run is slower: grammars are compiled lazily.`);
  };
  stage.slider('Copies of the snippet', { min: 1, max: 60, step: 1, value: copies, onInput: (v) => { copies = v; run(); } });
  stage.button('Run again', { onClick: run });
  run();
  stage.every(stage.preview ? 1500 : 2500, () => {
    if (stage.preview) copies = 4 + ((copies + 3) % 12);
    run();
  });
  return stage.dispose;
};

export default mount;
