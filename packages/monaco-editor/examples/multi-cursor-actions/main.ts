// Built-in multi-cursor actions: next match, then all matches
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['let total = 0;', 'total += price;', 'total *= 1.2;', 'return total;'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const report = (): void => stage.info(`${editor.getSelections()?.length ?? 0} selections`);
    stage.own(editor.onDidChangeCursorSelection(report));

    const run = (id: string): void => void editor.trigger('ui', id, {});
    editor.setSelection(new monaco.Selection(1, 5, 1, 10));
    stage.button('Add next match', { onClick: () => run('editor.action.addSelectionToNextFindMatch') });
    stage.button('Select all matches', { onClick: () => run('editor.action.selectHighlights') });
    stage.button('Type "sum"', { onClick: () => run('type') });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        editor.setSelection(new monaco.Selection(1, 5, 1, 10));
        await stage.wait(900);
        for (let i = 0; i < 3; i++) {
          editor.trigger('demo', 'editor.action.addSelectionToNextFindMatch', {});
          stage.say(`addSelectionToNextFindMatch ×${i + 1}: ${editor.getSelections()?.length} cursors`);
          await stage.wait(800);
        }
        await stage.type(editor, 'sum');
        await stage.wait(1500);
      });
    }
  },
  { hint: 'Select a word and press the first button repeatedly (Ctrl+D does the same).' },
);
