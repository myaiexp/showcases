// A linter of your own: check the text on every change and publish markers
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `Write short lines.
This line is far too long for the house style and the linter will say so.
Avoid trailing spaces   
TODO: finish this note
`;
const MAX = 48;

/** The rules: line length, trailing whitespace and TODO notes. */
function lint(model: monaco.editor.ITextModel): monaco.editor.IMarkerData[] {
  const out: monaco.editor.IMarkerData[] = [];
  for (let n = 1; n <= model.getLineCount(); n++) {
    const line = model.getLineContent(n);
    if (line.length > MAX) {
      out.push({ severity: monaco.MarkerSeverity.Warning, message: `Line is ${line.length} characters (max ${MAX}).`, startLineNumber: n, startColumn: MAX + 1, endLineNumber: n, endColumn: line.length + 1, source: 'house-style' });
    }
    const trailing = /\s+$/.exec(line);
    if (trailing) {
      out.push({ severity: monaco.MarkerSeverity.Error, message: 'Trailing whitespace.', startLineNumber: n, startColumn: trailing.index + 1, endLineNumber: n, endColumn: line.length + 1, source: 'house-style' });
    }
    const todo = line.indexOf('TODO');
    if (todo >= 0) {
      out.push({ severity: monaco.MarkerSeverity.Info, message: 'Open TODO.', startLineNumber: n, startColumn: todo + 1, endLineNumber: n, endColumn: todo + 5, source: 'house-style' });
    }
  }
  return out;
}

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'plaintext'));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, rulers: [MAX] }),
    );

    // Re-run the rules on every edit and replace this owner's markers
    const check = (): void => {
      const markers = lint(model);
      monaco.editor.setModelMarkers(model, 'house-style', markers);
      stage.say(`${markers.length} problem${markers.length === 1 ? '' : 's'}`);
    };
    check();
    stage.own(model.onDidChangeContent(check));

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1500);
        // Fix the trailing spaces, then the TODO
        model.applyEdits([{ range: new monaco.Range(3, 23, 3, 26), text: '' }]);
        await stage.wait(1200);
        editor.setPosition({ lineNumber: 4, column: 1 });
        model.applyEdits([{ range: new monaco.Range(4, 1, 4, 7), text: 'Done: ' }]);
        await stage.wait(2000);
      });
    }
  },
  { hint: 'Edit the text: the markers update as you type' },
);
