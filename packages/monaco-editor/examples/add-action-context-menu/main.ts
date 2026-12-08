// addAction: Ctrl/Cmd+Shift+U and a context-menu item that upper-case the selection
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['make this shout', 'and this one too', 'leave the rest alone'].join('\n');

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

    // addAction returns a disposable that unregisters the action again
    stage.own(
      editor.addAction({
        id: 'demo.uppercase',
        label: 'Upper-case selection',
        keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyU],
        // The menu group and order decide where it appears in the right-click menu
        contextMenuGroupId: '1_modification',
        contextMenuOrder: 0.5,
        run: (ed) => {
          const model = ed.getModel()!;
          const edits = (ed.getSelections() ?? []).map((s) => ({ range: s, text: model.getValueInRange(s).toUpperCase() }));
          ed.executeEdits('demo.uppercase', edits);
          stage.say('demo.uppercase ran');
        },
      }),
    );
    stage.say('addAction({ id: "demo.uppercase", keybindings, contextMenuGroupId })');
    // getAction finds it by id, so code can run it as well
    stage.button('Run the action', { onClick: () => void editor.getAction('demo.uppercase')?.run() });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        editor.setSelection(new monaco.Selection(1, 1, 1, 16));
        await stage.wait(1200);
        // trigger runs an action by id, like a keybinding or the menu would
        editor.trigger('demo', 'demo.uppercase', {});
        await stage.wait(1200);
        editor.setSelection(new monaco.Selection(2, 1, 2, 17));
        await stage.wait(900);
        editor.trigger('demo', 'demo.uppercase', {});
        await stage.wait(1800);
      });
    }
  },
  { hint: 'Select text, then press Ctrl+Shift+U or right-click and pick "Upper-case selection".' },
);
