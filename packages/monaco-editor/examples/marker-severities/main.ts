// setModelMarkers: errors, warnings, infos and hints drawn as squiggles
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const TEXT = `let total = 0
for (const x of items) total += x
console.log(totl)
// TODO: handle empty lists
`;

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(TEXT, 'plaintext'));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 180 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
  );

  // Markers belong to an owner; setting them again for that owner replaces the set
  const markers: monaco.editor.IMarkerData[] = [
    { severity: monaco.MarkerSeverity.Error, message: "Cannot find name 'totl'.", startLineNumber: 3, startColumn: 13, endLineNumber: 3, endColumn: 17 },
    { severity: monaco.MarkerSeverity.Warning, message: 'Missing semicolon.', startLineNumber: 1, startColumn: 14, endLineNumber: 1, endColumn: 14 },
    { severity: monaco.MarkerSeverity.Info, message: "'items' comes from the outer scope.", startLineNumber: 2, startColumn: 17, endLineNumber: 2, endColumn: 22 },
    { severity: monaco.MarkerSeverity.Hint, message: 'Consider reduce().', startLineNumber: 2, startColumn: 1, endLineNumber: 2, endColumn: 4 },
  ];
  monaco.editor.setModelMarkers(model, 'demo-linter', markers);
  stage.say('Error · Warning · Info · Hint');

  // Hovering a squiggle shows its message; the card points at each in turn
  if (stage.preview) {
    stage.loop(async () => {
      for (const m of markers) {
        editor.setPosition({ lineNumber: m.startLineNumber, column: m.startColumn });
        editor.trigger('demo', 'editor.action.showHover', {});
        stage.say(`${monaco.MarkerSeverity[m.severity]}: ${m.message}`);
        await stage.wait(1800);
      }
    });
  }
});
