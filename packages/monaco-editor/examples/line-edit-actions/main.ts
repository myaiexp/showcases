// Built-in line actions run from code with editor.trigger
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const pear = 3;', 'const apple = 1;', 'const mango = 2;', 'const fig = 4;'].join('\n');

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
    // trigger(source, actionId, payload) runs any action by id
    const actions: [string, string][] = [
      ['Move down', 'editor.action.moveLinesDownAction'],
      ['Copy down', 'editor.action.copyLinesDownAction'],
      ['Delete line', 'editor.action.deleteLines'],
      ['Comment', 'editor.action.commentLine'],
      ['Sort all', 'editor.action.sortLinesAscending'],
    ];
    for (const [label, id] of actions) {
      stage.button(label, {
        onClick: () => {
          if (id.endsWith('sortLinesAscending')) editor.trigger('ui', 'editor.action.selectAll', {});
          editor.trigger('ui', id, {});
          stage.say(id);
        },
      });
    }
    editor.setPosition({ lineNumber: 1, column: 1 });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        editor.setPosition({ lineNumber: 1, column: 1 });
        await stage.wait(800);
        for (const [, id] of [actions[0]!, actions[1]!, actions[3]!, actions[2]!]) {
          editor.trigger('demo', id!, {});
          stage.say(id!);
          await stage.wait(1100);
        }
        editor.trigger('demo', 'editor.action.selectAll', {});
        editor.trigger('demo', 'editor.action.sortLinesAscending', {});
        stage.say('editor.action.sortLinesAscending');
        await stage.wait(1500);
      });
    }
  },
);
