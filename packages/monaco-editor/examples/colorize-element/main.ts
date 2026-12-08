// colorizeElement: highlight <pre> blocks in place from their data-lang attribute
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const BLOCKS: [string, string][] = [
  ['text/css', 'a:hover { color: #ff7043; }'],
  ['javascript', 'export const twice = (n) => n * 2;'],
  ['html', '<button class="primary">Save</button>'],
  ['json', '{ "theme": "vs-dark", "fontSize": 14 }'],
  ['shell', 'npm install monaco-editor'],
];

export default monacoExample(import.meta.url, async (stage) => {
  // Plain <pre> elements, as they might come from a page's markup
  const pres = BLOCKS.map(([lang, code]) => {
    const pre = document.createElement('pre');
    pre.dataset['lang'] = lang;
    pre.textContent = code;
    pre.style.fontSize = `${stage.font}px`;
    stage.root.append(pre);
    return pre;
  });
  stage.say('plain text, then colorizeElement(pre, {}) one by one');

  // Each call reads data-lang (a language id or a MIME type) and replaces the text with spans
  const run = async (): Promise<void> => {
    for (const [i, pre] of pres.entries()) pre.textContent = BLOCKS[i]![1];
    await stage.wait(700);
    for (const pre of pres) {
      await monaco.editor.colorizeElement(pre, { tabSize: 2 });
      stage.say(`colorizeElement: data-lang="${pre.dataset['lang']}"`);
      await stage.wait(stage.preview ? 450 : 250);
    }
  };
  await run();
  stage.button('Run again', { onClick: () => stage.play(run) });
  if (stage.preview) stage.loop(async () => { await stage.wait(1800); await run(); });
});
