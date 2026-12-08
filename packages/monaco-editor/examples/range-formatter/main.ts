// registerDocumentRangeFormattingEditProvider: Format Selection touches only the selected lines
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `list
     apple   
        pear
     plum    
   fig   
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'outline' });

    stage.own(
      monaco.languages.registerDocumentRangeFormattingEditProvider('outline', {
        provideDocumentRangeFormattingEdits(model, range, options) {
          const unit = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
          const edits: monaco.languages.TextEdit[] = [];
          // Only the lines in `range`: trim the end, and use one indent unit
          for (let line = range.startLineNumber; line <= range.endLineNumber; line++) {
            const text = model.getLineContent(line);
            const body = text.trim();
            if (!body || text === unit + body || line === 1) continue;
            edits.push({ range: new monaco.Range(line, 1, line, text.length + 1), text: unit + body });
          }
          return edits;
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'outline',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        tabSize: 2,
        renderWhitespace: 'all',
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideDocumentRangeFormattingEdits(model, range, options)');

    const formatSelection = (): void => void editor.trigger('demo', 'editor.action.formatSelection', {});
    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setSelection(new monaco.Selection(2, 1, 3, 1));
        await stage.wait(1500);
        formatSelection();
        await stage.wait(2200);
      });
    } else {
      editor.setSelection(new monaco.Selection(2, 1, 3, 1));
      stage.button('Format selection', { onClick: formatSelection });
    }
  },
  { frame: true, hint: 'Select some lines and press Ctrl+K Ctrl+F or the button: unselected lines stay as they are.' },
);
