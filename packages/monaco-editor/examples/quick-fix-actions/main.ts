// Code actions: a marker for each misspelling and a quick fix that replaces it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `Teh cake needs flour.
Add teh eggs, then stir.
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'prose' });

    // Markers are the diagnostics the quick fix will answer
    const check = (model: monaco.editor.ITextModel): void => {
      const markers: monaco.editor.IMarkerData[] = [];
      for (const m of model.findMatches('\\bteh\\b', false, true, false, null, false)) {
        markers.push({
          severity: monaco.MarkerSeverity.Warning,
          message: 'Did you mean "the"?',
          startLineNumber: m.range.startLineNumber,
          startColumn: m.range.startColumn,
          endLineNumber: m.range.endLineNumber,
          endColumn: m.range.endColumn,
        });
      }
      monaco.editor.setModelMarkers(model, 'spell', markers);
    };

    stage.own(
      monaco.languages.registerCodeActionProvider('prose', {
        // context.markers are the diagnostics under the range the user asked about
        provideCodeActions(model, _range, context) {
          const actions: monaco.languages.CodeAction[] = context.markers.map((marker) => ({
            title: 'Change to "the"',
            kind: 'quickfix',
            diagnostics: [marker],
            isPreferred: true,
            edit: {
              edits: [
                {
                  resource: model.uri,
                  versionId: model.getVersionId(),
                  textEdit: { range: new monaco.Range(marker.startLineNumber, marker.startColumn, marker.endLineNumber, marker.endColumn), text: 'the' },
                },
              ],
            },
          }));
          return { actions, dispose() {} };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'prose',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lightbulb: { enabled: monaco.editor.ShowLightbulbIconMode.On },
      }),
    );
    const model = editor.getModel()!;
    check(model);
    stage.own(model.onDidChangeContent(() => check(model)));
    stage.say('registerCodeActionProvider → CodeAction { title, kind, diagnostics, edit }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 1, column: 2 });
        await stage.wait(1500);
        editor.trigger('demo', 'editor.action.quickFix', {});
        await stage.wait(1800);
        editor.trigger('demo', 'editor.action.autoFix', {});
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Put the cursor on a squiggle and press Ctrl+. (or click the light bulb).' },
);
