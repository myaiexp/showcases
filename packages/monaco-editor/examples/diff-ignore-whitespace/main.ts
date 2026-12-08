// ignoreTrimWhitespace: re-indented lines count as changes, or don't
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = `if (ready) {
start();
log("started");
}
stop();
`;
// Same code, re-indented, plus one real change on the last line
const MODIFIED = `if (ready) {
    start();
    log("started");
}
stop(true);
`;

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 220 }), {
      // The default: leading and trailing whitespace is not a difference
      ignoreTrimWhitespace: true,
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

  // Count the changed blocks each time the diff is recomputed
  let current = true;
  stage.own(
    diff.onDidUpdateDiff(() => {
      const changes = diff.getLineChanges() ?? [];
      stage.say(`ignoreTrimWhitespace: ${current} · ${changes.length} change${changes.length === 1 ? '' : 's'}`);
    }),
  );
  const set = (ignore: boolean): void => {
    current = ignore;
    diff.updateOptions({ ignoreTrimWhitespace: ignore });
  };
  stage.toggle('Ignore trim whitespace', { checked: true, onChange: set });
  if (stage.preview) stage.every(3000, (n) => set(n % 2 === 1));
});
