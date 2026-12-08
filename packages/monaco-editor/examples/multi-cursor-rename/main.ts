// Multi-cursor editing: grab each occurrence with Ctrl+D, type once, edit them all
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let count = 0;
for (const item of list) {
  if (item.done) count += 1;
}
const label = count + " of " + list.length;
console.log("count:", count);
`;

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'javascript'));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        model,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
        // Alt+click adds a cursor (the default modifier)
        multiCursorModifier: 'alt',
      }),
    );
    stage.own(
      editor.onDidChangeCursorSelection(() => {
        const n = editor.getSelections()?.length ?? 0;
        stage.say(`${n} cursor${n === 1 ? '' : 's'}`);
      }),
    );

    const demo = async (): Promise<void> => {
      model.setValue(START);
      // 1. Put a cursor on the word, then add the next match four times (Ctrl+D)
      editor.setSelection(new monaco.Selection(1, 5, 1, 10));
      await stage.wait(700);
      for (let i = 0; i < 4; i++) {
        editor.trigger('demo', 'editor.action.addSelectionToNextFindMatch', {});
        await stage.wait(450);
      }
      // 2. One keystroke stream edits every selection
      await stage.type(editor, 'finished', { cps: 8 });
      await stage.wait(900);
      // 3. A cursor at the end of lines 1, 5 and 6 at once, set directly
      editor.setSelections([1, 5, 6].map((line) => {
        const col = model.getLineMaxColumn(line);
        return new monaco.Selection(line, col, line, col);
      }));
      await stage.wait(500);
      await stage.type(editor, ' // ✓', { cps: 8 });
      await stage.wait(2200);
    };
    // Cards play it on a loop; the full view plays it on request
    if (stage.preview) stage.loop(demo);
    stage.button('Play the demo', { onClick: () => stage.play(demo) });
  },
  { hint: 'Select a word and press Ctrl+D (Cmd+D) to add the next match; Alt+click adds cursors' },
);
