// registerOnTypeFormattingEditProvider: typing ";" tidies the line you just finished
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = 'speed = 10;\n';

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'assign' });

    stage.own(
      monaco.languages.registerOnTypeFormattingEditProvider('assign', {
        // These characters ask the provider for edits
        autoFormatTriggerCharacters: [';'],
        provideOnTypeFormattingEdits(model, position) {
          const text = model.getLineContent(position.lineNumber);
          const tidy = text.replace(/\s*=\s*/, ' = ').replace(/\s+;/, ';').trim();
          return tidy === text ? [] : [{ range: new monaco.Range(position.lineNumber, 1, position.lineNumber, text.length + 1), text: tidy }];
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'assign',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        formatOnType: true,
      }),
    );
    const model = editor.getModel()!;
    stage.say('formatOnType + autoFormatTriggerCharacters: [";"]');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(700);
        await stage.type(editor, 'x=5   ');
        await stage.wait(900);
        await stage.type(editor, ';');
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Type "y=3" and then ";" on the next line.' },
);
