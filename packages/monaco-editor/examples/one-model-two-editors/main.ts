// Two editors on one model: an edit in either shows up in both at once
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `# Notes
Both panes show the same model.
`;

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // One model, owned by the example
    const model = stage.own(monaco.editor.createModel(START, 'markdown'));

    // Two views of it, each with its own cursor, scroll and options
    const options = { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 };
    const left = stage.own(monaco.editor.create(stage.pane({ height: 150, label: 'editor A' }), options));
    const right = stage.own(monaco.editor.create(stage.pane({ height: 150, label: 'editor B' }), { ...options, lineNumbers: 'off', renderLineHighlight: 'none' }));

    stage.own(model.onDidChangeContent(() => stage.say(`one model, version ${model.getVersionId()}, ${model.getLineCount()} lines`)));

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        left.setPosition({ lineNumber: 3, column: 1 });
        await stage.type(left, '- typed in A\n', { cps: 16 });
        right.setPosition({ lineNumber: 4, column: 1 });
        await stage.type(right, '- typed in B', { cps: 16 });
        await stage.wait(1800);
      });
    }
  },
  { hint: 'Type in either editor' },
);
