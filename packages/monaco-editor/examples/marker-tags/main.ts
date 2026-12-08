// MarkerTag: Unnecessary code fades out, Deprecated code is struck through
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const TEXT = `import { unusedHelper, format } from "./util";

const legacy = escape("a b");
const value = format(legacy);
`;

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(TEXT, 'javascript'));
  stage.own(
    monaco.editor.create(stage.pane({ height: 160 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
  );

  // Tags change how a marker is drawn; Hint severity keeps the squiggle away
  const tagged: monaco.editor.IMarkerData[] = [
    { severity: monaco.MarkerSeverity.Hint, tags: [monaco.MarkerTag.Unnecessary], message: "'unusedHelper' is declared but never used.", startLineNumber: 1, startColumn: 10, endLineNumber: 1, endColumn: 22 },
    { severity: monaco.MarkerSeverity.Hint, tags: [monaco.MarkerTag.Deprecated], message: "'escape' is deprecated.", startLineNumber: 3, startColumn: 16, endLineNumber: 3, endColumn: 22 },
  ];
  const show = (on: boolean): void => {
    monaco.editor.setModelMarkers(model, 'tags-demo', on ? tagged : []);
    stage.say(on ? 'MarkerTag.Unnecessary · MarkerTag.Deprecated' : 'no markers');
  };
  show(true);
  stage.toggle('Tagged markers', { checked: true, onChange: show });
  if (stage.preview) stage.every(2000, (n) => show(n % 2 === 1));
});
