// setSelections: one cursor per line, typed into together
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['apple = 1', 'banana = 2', 'cherry = 3', 'damson = 4'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        value: CODE,
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const report = (): void => stage.info(`${editor.getSelections()?.length ?? 0} cursors`);
    stage.own(editor.onDidChangeCursorSelection(report));

    // One selection per line start: a cursor each
    const cursors = (): monaco.Selection[] => [1, 2, 3, 4].map((l) => new monaco.Selection(l, 1, l, 1));
    stage.button('Cursor on every line', { onClick: () => editor.setSelections(cursors()) });
    stage.button('Type "// "', { onClick: () => editor.trigger('ui', 'type', { text: '// ' }) });
    stage.button('Select first words', {
      onClick: () => editor.setSelections([1, 2, 3, 4].map((l) => new monaco.Selection(l, 1, l, editor.getModel()!.getLineContent(l).indexOf(' ') + 1))),
    });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        stage.say('setSelections: four cursors');
        editor.setSelections(cursors());
        await stage.wait(1000);
        await stage.type(editor, '// ');
        await stage.wait(900);
        stage.say('setSelections: a word selected on each line');
        editor.setSelections([1, 2, 3, 4].map((l) => new monaco.Selection(l, 4, l, 6)));
        await stage.wait(1200);
        await stage.type(editor, 'X');
        await stage.wait(1500);
      });
    }
  },
  { hint: 'Click the buttons in order, or Alt+click to add cursors yourself.' },
);
