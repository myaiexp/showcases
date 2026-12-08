// wordPattern: what counts as a word for double-click, Ctrl+arrows and getWordAtPosition
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `$user-name = $full-title
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'vars-dash' });

    const define = (dashed: boolean): void => {
      // Without a wordPattern the default splits "user-name" at the hyphen
      monaco.languages.setLanguageConfiguration('vars-dash', dashed ? { wordPattern: /\$?[\w-]+/ } : {});
      stage.say(dashed ? 'wordPattern: /\\$?[\\w-]+/ — "$user-name" is one word' : 'no wordPattern: the default splits at "-"');
    };
    define(true);

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 160 }), { value: START, language: 'vars-dash', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    const show = (): void => {
      const p = editor.getPosition();
      const w = p && model.getWordAtPosition(p);
      stage.info(`getWordAtPosition → ${w ? `"${w.word}" (columns ${w.startColumn}–${w.endColumn})` : 'null'}`);
    };
    stage.own(editor.onDidChangeCursorPosition(show));
    stage.toggle('wordPattern', { checked: true, onChange: define });

    // Select the word at the cursor, the way a double click does
    const selectWord = (): void => {
      const p = editor.getPosition()!;
      const w = model.getWordAtPosition(p);
      if (w) editor.setSelection(new monaco.Selection(p.lineNumber, w.startColumn, p.lineNumber, w.endColumn));
    };

    if (stage.preview) {
      let dashed = true;
      stage.loop(async () => {
        define(dashed);
        editor.setPosition({ lineNumber: 1, column: 4 });
        selectWord();
        await stage.wait(1700);
        dashed = !dashed;
      });
    } else {
      stage.own(editor.onDidChangeCursorSelection(() => undefined));
      stage.button('Select word at cursor', { onClick: selectWord });
    }
  },
  { frame: true, hint: 'Put the cursor in $user-name, press the button, then switch the pattern off.' },
);
