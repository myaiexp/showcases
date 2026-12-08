// The lib compiler option: which built-in type declarations (ES5, ES2015, DOM) the checker knows
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `const seen = new Map<string, number>();
const last = [1, 2, 3].at(-1);
const title = document.title;
const wait = Promise.resolve(1);
`;

const LIBS: Record<string, string[]> = {
  es5: ['es5'],
  'es2015 + dom': ['es2015', 'dom'],
  'es2022 + dom': ['es2022', 'dom'],
};

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    const apply = (name: string): void => {
      ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, target: ts.ScriptTarget.ESNext, lib: LIBS[name]! });
      stage.say(`lib: ${JSON.stringify(LIBS[name])}`);
    };
    apply('es2022 + dom');

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///lib.ts')));
    stage.own(monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }));
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no errors');
      }),
    );

    stage.select('lib', {
      options: Object.keys(LIBS).map((name) => ({ value: name, label: name })),
      value: 'es2022 + dom',
      onChange: apply,
    });

    if (stage.preview) {
      const names = Object.keys(LIBS);
      let i = 0;
      stage.loop(async () => {
        apply(names[i++ % names.length]!);
        await stage.wait(2800);
      });
    }
  },
  { frame: true },
);
