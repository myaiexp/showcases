// getModelMarkers + onDidChangeMarkers: a problems panel for two owners
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const TEXT = `name = "demo"
version = 1.0
port = "8080"
debug = yes
`;

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(TEXT, 'ini', monaco.Uri.parse('file:///problems-panel/app.toml')));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 130 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
  );
  const panel = document.createElement('div');
  panel.className = 'problems';
  stage.root.append(panel);

  // List every marker on this model, whoever published it
  const render = (): void => {
    const all = monaco.editor.getModelMarkers({ resource: model.uri });
    panel.replaceChildren(
      ...all.map((m) => {
        const row = document.createElement('div');
        row.className = m.severity === monaco.MarkerSeverity.Error ? 'err' : 'warn';
        row.textContent = `${m.owner}  ${m.startLineNumber}:${m.startColumn}  ${m.message}`;
        return row;
      }),
    );
    stage.say(`${all.length} problem(s) from ${new Set(all.map((m) => m.owner)).size} owner(s)`);
  };
  stage.own(monaco.editor.onDidChangeMarkers((uris) => uris.some((u) => u.toString() === model.uri.toString()) && render()));

  // Two independent owners publish their own markers
  const typesOwner = (): void =>
    monaco.editor.setModelMarkers(model, 'panel.types', [
      { severity: monaco.MarkerSeverity.Error, message: 'port must be a number', startLineNumber: 3, startColumn: 8, endLineNumber: 3, endColumn: 14 },
      { severity: monaco.MarkerSeverity.Error, message: 'debug must be true or false', startLineNumber: 4, startColumn: 9, endLineNumber: 4, endColumn: 12 },
    ]);
  const styleOwner = (): void =>
    monaco.editor.setModelMarkers(model, 'panel.style', [
      { severity: monaco.MarkerSeverity.Warning, message: 'versions are strings', startLineNumber: 2, startColumn: 11, endLineNumber: 2, endColumn: 14 },
    ]);
  typesOwner();
  styleOwner();
  stage.onDispose(() => ['panel.types', 'panel.style'].forEach((o) => monaco.editor.setModelMarkers(model, o, [])));

  // removeAllMarkers clears one owner on every model in the window, leaving the other's
  stage.button("Clear types", { onClick: () => monaco.editor.removeAllMarkers('panel.types') });
  stage.button("Clear style", { onClick: () => monaco.editor.removeAllMarkers('panel.style') });
  stage.button('Publish both', { onClick: () => (typesOwner(), styleOwner()) });
  if (stage.preview) {
    stage.loop(async () => {
      await stage.wait(1800);
      monaco.editor.removeAllMarkers('panel.types');
      await stage.wait(1800);
      monaco.editor.removeAllMarkers('panel.style');
      await stage.wait(1200);
      typesOwner();
      styleOwner();
      editor.revealLine(1);
    });
  }
});
