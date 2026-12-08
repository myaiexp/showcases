// columnSelection: rectangular selections that become one cursor per line
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['id   name    score', '01   alice   0042', '02   bob     0017', '03   carol   0093', '04   dave    0008'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: CODE,
        language: 'plaintext',
        columnSelection: true,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.say('columnSelection: true');
    const report = (): void => stage.info(editor.getSelections()?.map((s) => `${s.startLineNumber}:${s.startColumn} → ${s.endLineNumber}:${s.endColumn}`).join('\n') ?? '');
    stage.own(editor.onDidChangeCursorSelection(report));
    stage.toggle('columnSelection', { checked: true, onChange: (v) => editor.updateOptions({ columnSelection: v }) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 2, column: 6 });
        await stage.wait(700);
        // Column-select commands extend a rectangle one step at a time
        for (let i = 0; i < 3; i++) {
          editor.trigger('demo', 'cursorColumnSelectDown', {});
          await stage.wait(350);
        }
        for (let i = 0; i < 5; i++) {
          editor.trigger('demo', 'cursorColumnSelectRight', {});
          await stage.wait(250);
        }
        stage.say(`${editor.getSelections()?.length} selections, one per line`);
        await stage.wait(1800);
        editor.setPosition({ lineNumber: 1, column: 1 });
      });
    }
  },
  { hint: 'Drag the mouse over several lines: the selection is a rectangle.' },
);
