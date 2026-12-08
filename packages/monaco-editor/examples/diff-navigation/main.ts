// goToDiff('next' | 'previous'): jump the cursor from change to change
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

// A long file with a few scattered edits, so jumping has somewhere to go
const lines = Array.from({ length: 80 }, (_, i) => `const step${i + 1} = ${i + 1} * factor;`);
const ORIGINAL = lines.join('\n');
const MODIFIED = lines
  .map((l, i) => (i === 9 ? l.replace('* factor', '* factor * 2') : i === 34 ? '// step 35 removed' : i === 61 ? `${l}\nconst bonus = 62;` : l))
  .join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 260 }), {
      // Two columns in the full view; a pane under 600px (a card) shows the inline view
      renderSideBySideInlineBreakpoint: 600,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
    }),
  );
  diff.setModel({
    original: stage.own(monaco.editor.createModel(ORIGINAL, 'javascript')),
    modified: stage.own(monaco.editor.createModel(MODIFIED, 'javascript')),
  });

  // Report where the modified editor's cursor landed
  const modifiedEditor = diff.getModifiedEditor();
  stage.own(
    modifiedEditor.onDidChangeCursorPosition((e) => {
      stage.say(`goToDiff → line ${e.position.lineNumber}`);
    }),
  );

  // revealFirstDiff waits for the diff, then scrolls to it
  await diff.revealFirstDiff();
  stage.button('Previous change', { onClick: () => diff.goToDiff('previous') });
  stage.button('Next change', { onClick: () => diff.goToDiff('next') });
  if (stage.preview) stage.every(1800, () => diff.goToDiff('next'));
});
