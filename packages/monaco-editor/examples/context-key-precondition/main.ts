// createContextKey + precondition: an action enabled only for a non-empty selection
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['select some words in this line', 'then look at the action state'].join('\n');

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

    // A context key is a named value the action's `precondition` can test
    const longSelection = editor.createContextKey<boolean>('demo.longSelection', false);
    const update = (): void => {
      const sel = editor.getSelection();
      const len = sel ? editor.getModel()!.getValueInRange(sel).length : 0;
      longSelection.set(len >= 8);
      stage.say(`demo.longSelection = ${len >= 8} (${len} characters selected)`);
    };
    stage.own(editor.onDidChangeCursorSelection(update));

    const result: string[] = [];
    stage.own(
      editor.addAction({
        id: 'demo.measure',
        label: 'Measure long selection',
        precondition: 'demo.longSelection',
        contextMenuGroupId: 'navigation',
        run: (ed) => {
          result.push(`${ed.getModel()!.getValueInRange(ed.getSelection()!).length} characters`);
          stage.info(result.slice(-4).join('\n'));
        },
      }),
    );
    update();
    // isSupported reports whether the precondition currently holds
    stage.button('Run action', { onClick: () => void editor.getAction('demo.measure')?.run() });

    if (stage.preview) {
      stage.loop(async () => {
        for (const [line, end] of [[1, 5], [1, 20], [2, 6], [2, 29]] as const) {
          editor.setSelection(new monaco.Selection(line, 1, line, end));
          await stage.wait(300);
          stage.say(`isSupported() = ${editor.getAction('demo.measure')?.isSupported()}`);
          await stage.wait(1300);
        }
      });
    }
  },
  { hint: 'Select 8 or more characters, then open the right-click menu: the item is enabled only then.' },
);
