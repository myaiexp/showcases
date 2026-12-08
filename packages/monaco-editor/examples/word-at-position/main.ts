// getWordAtPosition: the word under the cursor
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const greeting = "hello world";', 'function sayHello(name) {', '  return greeting + name;', '}'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///word-at-position/main.js')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        model,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const mark = editor.createDecorationsCollection();

    const update = (): void => {
      const pos = editor.getPosition()!;
      // WordAtPosition has the word and its column span (endColumn exclusive)
      const word = model.getWordAtPosition(pos);
      const until = model.getWordUntilPosition(pos);
      mark.set(word ? [{ range: new monaco.Range(pos.lineNumber, word.startColumn, pos.lineNumber, word.endColumn), options: { inlineClassName: 'wp-word' } }] : []);
      stage.say(word ? `word "${word.word}" (columns ${word.startColumn}–${word.endColumn})` : 'no word here');
      stage.info(`getWordAtPosition → ${word ? word.word : 'null'}\ngetWordUntilPosition → "${until.word}"`);
    };
    stage.own(editor.onDidChangeCursorPosition(update));
    editor.setPosition({ lineNumber: 1, column: 8 });
    update();

    if (stage.preview) {
      stage.loop(async () => {
        for (const [l, c] of [[1, 8], [1, 22], [2, 14], [3, 12], [3, 20], [4, 1]] as const) {
          editor.setPosition({ lineNumber: l, column: c });
          await stage.wait(1000);
        }
      });
    }
  },
  { hint: 'Click anywhere in the text.' },
);
