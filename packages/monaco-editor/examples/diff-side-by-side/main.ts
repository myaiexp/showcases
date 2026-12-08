// createDiffEditor: two models compared side by side, changes marked line and character
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = `function greet(name) {
  console.log("Hello " + name);
}

greet("world");
`;

const EDITS = [
  ORIGINAL.replace('console.log("Hello " + name);', 'console.log(`Hello, ${name}!`);'),
  ORIGINAL.replace('greet("world");', 'greet("Monaco");\ngreet("VS Code");'),
  ORIGINAL.replace('function greet(name) {', 'function greet(name = "you") {').replace('\ngreet("world");\n', '\n'),
];

export default monacoExample(import.meta.url, async (stage) => {
  // The diff editor shows two models: the original on the left, the modified on the right
  const original = stage.own(monaco.editor.createModel(ORIGINAL, 'javascript'));
  const modified = stage.own(monaco.editor.createModel(EDITS[0]!, 'javascript'));
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 260 }), {
      automaticLayout: true,
      fontSize: stage.font,
      // Keep two columns even when the pane is narrower than the inline breakpoint
      useInlineViewWhenSpaceIsLimited: false,
      minimap: { enabled: false },
    }),
  );
  diff.setModel({ original, modified });
  stage.say('createDiffEditor + setModel({ original, modified })');

  // Editing the modified model recomputes the diff in the editor worker
  let i = 0;
  const next = (): void => {
    i = (i + 1) % EDITS.length;
    modified.setValue(EDITS[i]!);
  };
  stage.button('Next change', { onClick: next });
  if (stage.preview) stage.every(2600, next);
});
