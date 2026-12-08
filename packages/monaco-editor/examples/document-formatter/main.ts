// registerDocumentFormattingEditProvider: Format Document (Shift+Alt+F) lines up key = value pairs
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `name=pie
 crust  =  butter
filling= apple
temperature   =180
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'settings' });

    stage.own(
      monaco.languages.registerDocumentFormattingEditProvider('settings', {
        provideDocumentFormattingEdits(model) {
          const pairs = model.getLinesContent().map((line) => /^\s*(\w+)\s*=\s*(.*?)\s*$/.exec(line));
          const width = Math.max(...pairs.map((p) => p?.[1]?.length ?? 0));
          // One edit that replaces everything is the simplest correct answer
          const text = model
            .getLinesContent()
            .map((line, i) => (pairs[i] ? `${pairs[i]![1]!.padEnd(width)} = ${pairs[i]![2]}` : line))
            .join('\n');
          return [{ range: model.getFullModelRange(), text }];
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'settings',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideDocumentFormattingEdits(model, options) → TextEdit[]');

    const format = (): void => void editor.trigger('demo', 'editor.action.formatDocument', {});
    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1400);
        format();
        await stage.wait(2000);
      });
    } else {
      stage.button('Format document', { onClick: format });
    }
  },
  { frame: true, hint: 'Press Shift+Alt+F or the button.' },
);
