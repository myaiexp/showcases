// renderSideBySide: false puts removed and added lines in one column
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = `.button {
  color: white;
  background: steelblue;
  padding: 4px 8px;
}
`;
const MODIFIED = `.button {
  color: white;
  background: rebeccapurple;
  padding: 6px 12px;
  border-radius: 6px;
}
`;

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 280 }), {
      // One column: deleted lines in red above the lines that replace them
      renderSideBySide: false,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
    }),
  );
  diff.setModel({
    original: stage.own(monaco.editor.createModel(ORIGINAL, 'css')),
    modified: stage.own(monaco.editor.createModel(MODIFIED, 'css')),
  });
  stage.say('renderSideBySide: false');

  // The same option switches the layout live
  const show = (inline: boolean): void => {
    diff.updateOptions({ renderSideBySide: !inline, useInlineViewWhenSpaceIsLimited: false });
    stage.say(`renderSideBySide: ${!inline}`);
  };
  stage.toggle('Inline', { checked: true, onChange: show });
  if (stage.preview) stage.every(3200, (n) => show(n % 2 === 1));
});
