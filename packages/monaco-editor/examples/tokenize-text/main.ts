// monaco.editor.tokenize: the tokens behind the colours, with offsets and types
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const SAMPLES: [string, string][] = [
  ['javascript', 'let n = 42; // answer'],
  ['html', '<a href="#top">Top</a>'],
  ['sql', "SELECT * FROM t WHERE x = 'y';"],
  ['markdown', '## Title with **bold**'],
];

export default monacoExample(import.meta.url, async (stage) => {
  const strip = document.createElement('div');
  strip.className = 'strip';
  strip.style.fontSize = `${stage.font + 2}px`;
  stage.root.append(strip);

  const show = (i: number): void => {
    const [language, text] = SAMPLES[i]!;
    // One array of tokens per line; each token starts at an offset and has a type
    const [tokens = []] = monaco.editor.tokenize(text, language);
    strip.replaceChildren(
      ...tokens.map((t, k) => {
        const end = tokens[k + 1]?.offset ?? text.length;
        const cell = document.createElement('span');
        cell.className = 'tok';
        const piece = document.createElement('b');
        piece.textContent = text.slice(t.offset, end);
        const type = document.createElement('small');
        type.textContent = t.type || '(none)';
        cell.append(piece, type);
        return cell;
      }),
    );
    stage.say(`tokenize(text, '${language}'): ${tokens.length} tokens`);
    stage.info(tokens.map((t) => `${String(t.offset).padStart(3)}  ${t.type}`).join('\n'));
  };
  show(0);

  stage.select('Language', { options: SAMPLES.map(([l], i) => ({ value: i, label: l })), onChange: show });
  if (stage.preview) stage.every(2200, (n) => show((n + 1) % SAMPLES.length));
});
