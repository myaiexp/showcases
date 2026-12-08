// monaco.editor.colorize: highlighted HTML from a string, no editor needed
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const SNIPPETS: [string, string][] = [
  ['javascript', 'const total = items\n  .filter((i) => i.ok)\n  .reduce((a, i) => a + i.n, 0);'],
  ['python', 'for word in text.split():\n    counts[word] = counts.get(word, 0) + 1'],
  ['rust', 'fn main() {\n    let v: Vec<u32> = (1..=5).collect();\n    println!("{:?}", v);\n}'],
  ['css', '.card:hover {\n  transform: scale(1.05);\n  box-shadow: 0 4px 12px #0008;\n}'],
];

export default monacoExample(import.meta.url, async (stage) => {
  const out = document.createElement('div');
  out.className = 'listing';
  out.style.fontSize = `${stage.font}px`;
  stage.root.append(out);

  const show = async (i: number): Promise<void> => {
    const [language, text] = SNIPPETS[i]!;
    // colorize returns an HTML string of spans; the classes take their colours from the current theme
    const html = await monaco.editor.colorize(text, language, { tabSize: 2 });
    out.replaceChildren(...new DOMParser().parseFromString(html, 'text/html').body.childNodes);
    stage.say(`colorize(text, '${language}')`);
    stage.info(html);
  };
  await show(0);

  stage.select('Language', { options: SNIPPETS.map(([l], i) => ({ value: i, label: l })), onChange: (i) => void show(i) });
  if (stage.preview) stage.every(2200, (n) => void show((n + 1) % SNIPPETS.length));
});
