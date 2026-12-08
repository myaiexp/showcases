// editor.addCommand: a keybinding with a handler, no menu entry
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['Press Ctrl/Cmd+Enter to append a line.', 'Alt+D duplicates only while "duplicable" is on.'].join('\n');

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

    // This command belongs to this editor only, so other editors keep Ctrl+Enter
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      const model = editor.getModel()!;
      editor.executeEdits('cmd', [{ range: model.getFullModelRange().collapseToEnd(), text: `\nappended ${model.getLineCount()}` }]);
      stage.say('command ran: Ctrl+Enter');
    });
    // The third argument is a context-key expression: the binding works only while it is true
    const duplicable = editor.createContextKey<boolean>('demo.duplicable', true);
    editor.addCommand(
      monaco.KeyMod.Alt | monaco.KeyCode.KeyD,
      () => {
        editor.trigger('cmd', 'editor.action.copyLinesDownAction', {});
        stage.say('command ran: Alt+D');
      },
      'demo.duplicable',
    );
    stage.toggle('demo.duplicable', { checked: true, onChange: (v) => duplicable.set(v) });
    stage.say('addCommand(keybinding, handler, "demo.duplicable")');

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        // A keybinding cannot be pressed in a card, so the loop does the handler's work
        editor.setPosition({ lineNumber: 2, column: 1 });
        await stage.wait(1000);
        editor.trigger('demo', 'editor.action.copyLinesDownAction', {});
        stage.say('Alt+D: copyLinesDownAction');
        await stage.wait(1600);
      });
    }
  },
  { hint: 'Focus the editor, press Ctrl+Enter, or Alt+D with the toggle on.' },
);
