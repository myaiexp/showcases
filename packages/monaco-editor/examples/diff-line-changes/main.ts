// getLineChanges after onDidUpdateDiff: the diff as data, hunk by hunk
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf'].join('\n');
const VARIANTS = [
  ['alpha', 'BRAVO', 'charlie', 'delta', 'echo', 'foxtrot', 'golf'],
  ['alpha', 'bravo', 'delta', 'echo', 'echo two', 'foxtrot', 'golf'],
  ['zulu', 'alpha', 'bravo', 'charlie', 'delta', 'foxtrot', 'hotel'],
].map((lines) => lines.join('\n'));

export default monacoExample(import.meta.url, async (stage) => {
  const modified = stage.own(monaco.editor.createModel(VARIANTS[0]!, 'plaintext'));
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 220 }), {
      // Two columns in the full view; a pane under 600px (a card) shows the inline view
      renderSideBySideInlineBreakpoint: 600,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
      // Let the reader edit the left side too
      originalEditable: true,
    }),
  );
  diff.setModel({ original: stage.own(monaco.editor.createModel(ORIGINAL, 'plaintext')), modified });

  // Each ILineChange gives a line range on both sides; an empty side (end 0) is a pure insert or delete
  stage.own(
    diff.onDidUpdateDiff(() => {
      const changes = diff.getLineChanges() ?? [];
      const lines = changes.map((c) => {
        const kind = c.originalEndLineNumber === 0 ? 'added' : c.modifiedEndLineNumber === 0 ? 'removed' : 'changed';
        return `${kind.padEnd(8)} original ${c.originalStartLineNumber}-${c.originalEndLineNumber}  →  modified ${c.modifiedStartLineNumber}-${c.modifiedEndLineNumber}`;
      });
      stage.info(lines.join('\n') || 'no changes');
      stage.say(`${changes.length} line change${changes.length === 1 ? '' : 's'}: ${changes.map((c) => (c.originalEndLineNumber === 0 ? '+' : c.modifiedEndLineNumber === 0 ? '−' : '~')).join(' ')}`);
    }),
  );

  let i = 0;
  stage.button('Next variant', { onClick: () => modified.setValue(VARIANTS[(i = (i + 1) % VARIANTS.length)]!) });
  if (stage.preview) stage.every(2800, () => modified.setValue(VARIANTS[(i = (i + 1) % VARIANTS.length)]!));
});
