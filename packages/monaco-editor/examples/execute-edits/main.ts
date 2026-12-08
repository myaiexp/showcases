// executeEdits: scripted edits that undo as one step
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['let count = 0;', 'let total = 0;', 'let label = "n";'].join('\n');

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

    // Rewrite every `let` to `const` in one call
    const letToConst = (): void => {
      const model = editor.getModel()!;
      const edits = model.findMatches('let', false, false, true, null, false).map((m) => ({ range: m.range, text: 'const' }));
      // First argument is a source label; the last sets the selection afterwards
      editor.executeEdits('let-to-const', edits, [new monaco.Selection(1, 1, 1, 6)]);
      stage.say(`executeEdits: ${edits.length} edits, one undo step`);
    };
    stage.button('let → const', { onClick: letToConst });
    stage.button('Undo', { onClick: () => editor.trigger('ui', 'undo', {}) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        await stage.wait(900);
        letToConst();
        await stage.wait(1500);
        editor.trigger('demo', 'undo', {});
        stage.say('undo: all three edits revert together');
        await stage.wait(1800);
      });
    }
  },
  { hint: 'Run the edit, then Undo: one undo restores all three lines.' },
);
