// getSupportedActions: the editor's action list, each runnable by id
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const b = 2;', 'const a = 1;', 'const c = 3;'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    // Each entry has an id, a label and an alias, plus run() and isSupported()
    const actions = editor.getSupportedActions();
    const ids = ['editor.action.sortLinesAscending', 'editor.action.transformToUppercase', 'editor.action.commentLine', 'editor.action.deleteLines'];
    const picked = actions.filter((a) => ids.includes(a.id));
    stage.say(`${actions.length} supported actions`);
    stage.info(actions.slice(0, 12).map((a) => `${a.id}: ${a.label}`).join('\n') + `\n… ${actions.length - 12} more`);

    let current = picked[0]!;
    stage.select('action', { options: picked.map((a, i) => ({ value: i, label: a.label })), value: 0, onChange: (i) => (current = picked[i]!) });
    stage.button('Select all, then run', {
      onClick: () => {
        editor.trigger('ui', 'editor.action.selectAll', {});
        void current.run();
      },
    });

    if (stage.preview) {
      stage.loop(async () => {
        for (const a of picked) {
          editor.setValue(CODE);
          editor.trigger('demo', 'editor.action.selectAll', {});
          stage.say(`${a.id}.run()`);
          await stage.wait(700);
          await a.run();
          await stage.wait(1200);
        }
      });
    }
  },
);
