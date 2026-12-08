// pushEditOperations and pushStackElement: grouping edits for undo
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel('start', 'plaintext', monaco.Uri.parse('file:///push-edit-operations/a.txt')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        model,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const append = (text: string): void => {
      const end = model.getFullModelRange().getEndPosition();
      // The edit joins the current undo group; the callback returns the cursor to leave
      model.pushEditOperations(null, [{ range: new monaco.Range(end.lineNumber, end.column, end.lineNumber, end.column), text }], () => null);
    };
    const report = (): void => stage.say(`${JSON.stringify(model.getValue())}`);
    stage.own(model.onDidChangeContent(report));

    const step = (word: string): void => {
      // pushStackElement closes the previous group: the next edit starts a new undo step
      model.pushStackElement();
      append(` ${word}`);
      model.pushStackElement();
    };
    stage.button('Add "one"', { onClick: () => step('one') });
    stage.button('Add "two"', { onClick: () => step('two') });
    stage.button('Undo', { onClick: () => model.undo() });
    stage.button('Redo', { onClick: () => model.redo() });

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue('start');
        for (const w of ['one', 'two', 'three']) {
          step(w);
          await stage.wait(700);
        }
        for (let i = 0; i < 3; i++) {
          model.undo();
          await stage.wait(600);
        }
        model.redo();
        await stage.wait(1000);
      });
    }
  },
  { hint: 'Add words, then Undo: each step goes back one word.' },
);
