// javascriptDefaults with checkJs: type errors in plain JavaScript, found through JSDoc types
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `/** @param {number} price */
function withTax(price) {
  return price * 1.24;
}
withTax("ten");

/** @type {string[]} */
const names = [1, 2];
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const js = monaco.typescript.javascriptDefaults;

    const apply = (check: boolean): void => {
      // checkJs makes the checker read the JSDoc; semantic validation must be on to report it
      js.setCompilerOptions({ allowNonTsExtensions: true, allowJs: true, checkJs: check, target: monaco.typescript.ScriptTarget.ES2020 });
      js.setDiagnosticsOptions({ noSemanticValidation: false, noSyntaxValidation: false });
      stage.say(`javascriptDefaults: checkJs ${check}`);
    };
    apply(true);

    const model = stage.own(monaco.editor.createModel(START, 'javascript', monaco.Uri.parse('file:///check.js')));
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
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no errors');
      }),
    );

    stage.toggle('checkJs', { checked: true, onChange: apply });

    if (stage.preview) {
      let on = true;
      stage.loop(async () => {
        await stage.wait(2500);
        on = !on;
        apply(on);
      });
    }
  },
  { frame: true },
);
