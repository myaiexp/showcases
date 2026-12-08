// The modified side is an ordinary editor: type into it and the diff follows
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = `# Shopping
- bread
- milk
`;

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const modified = stage.own(monaco.editor.createModel(ORIGINAL, 'markdown'));
    const diff = stage.own(
      monaco.editor.createDiffEditor(stage.pane({ height: 240 }), {
        // Two columns in the full view; a pane under 600px (a card) shows the inline view
        renderSideBySideInlineBreakpoint: 600,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        // Recompute quickly enough to keep up with typing
        maxComputationTime: 1000,
      }),
    );
    diff.setModel({ original: stage.own(monaco.editor.createModel(ORIGINAL, 'markdown')), modified });

    // getModifiedEditor() is a full code editor: cursor, typing, undo
    const editor = diff.getModifiedEditor();
    stage.own(diff.onDidUpdateDiff(() => stage.say(`${diff.getLineChanges()?.length ?? 0} changed block(s)`)));

    if (stage.preview) {
      stage.loop(async () => {
        modified.setValue(ORIGINAL);
        editor.setPosition({ lineNumber: 3, column: 7 });
        await stage.wait(800);
        await stage.type(editor, '\n- eggs\n- coffee', { cps: 14 });
        await stage.wait(900);
        editor.setSelection(new monaco.Selection(2, 3, 2, 8));
        await stage.type(editor, 'rye bread', { cps: 14 });
        await stage.wait(2000);
      });
    }
  },
  { hint: 'Type in the right-hand side' },
);
