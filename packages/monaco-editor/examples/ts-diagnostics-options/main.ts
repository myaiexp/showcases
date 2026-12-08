// setDiagnosticsOptions: switch semantic, syntax and suggestion checks off, or ignore one error code
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `const count: number = "three";
function twice(x: number) {
  return x * 2
}
let unused = 1;
twice(count
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    const diag = { noSemanticValidation: false, noSyntaxValidation: false, noSuggestionDiagnostics: false, ignore: false };

    const apply = (): void => {
      ts.typescriptDefaults.setDiagnosticsOptions({
        noSemanticValidation: diag.noSemanticValidation,
        noSyntaxValidation: diag.noSyntaxValidation,
        noSuggestionDiagnostics: diag.noSuggestionDiagnostics,
        // 2322 is "Type 'x' is not assignable to type 'y'"
        diagnosticCodesToIgnore: diag.ignore ? [2322] : [],
      });
      stage.say(`diagnostics: ${JSON.stringify(diag)}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///diag.ts')));
    stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), {
        model,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
      }),
    );
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no markers');
      }),
    );

    const flip = (key: keyof typeof diag) => (v: boolean) => {
      diag[key] = v;
      apply();
    };
    stage.toggle('noSemanticValidation', { checked: false, onChange: flip('noSemanticValidation') });
    stage.toggle('noSyntaxValidation', { checked: false, onChange: flip('noSyntaxValidation') });
    stage.toggle('noSuggestionDiagnostics', { checked: false, onChange: flip('noSuggestionDiagnostics') });
    stage.toggle('ignore code 2322', { checked: false, onChange: flip('ignore') });

    if (stage.preview) {
      const keys: (keyof typeof diag)[] = ['noSemanticValidation', 'noSyntaxValidation', 'ignore'];
      let i = 0;
      stage.loop(async () => {
        await stage.wait(2200);
        const key = keys[i++ % keys.length]!;
        diag[key] = true;
        apply();
        await stage.wait(2200);
        diag[key] = false;
        apply();
      });
    }
  },
  { frame: true },
);
