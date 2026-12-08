// setCompilerOptions: noImplicitAny, strictNullChecks and target change which errors appear
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `function double(n) {
  return n * 2;
}
const names = ['ada', 'bob'];
const first: string = names.find((n) => n === 'ada');
const big = 10n ** 2n;
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    const opts = { noImplicitAny: false, strictNullChecks: false, target: ts.ScriptTarget.ES2020 };

    // Every call replaces the window's TypeScript compiler options; the worker re-checks
    const apply = (): void => {
      ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, ...opts });
      stage.say(`noImplicitAny ${opts.noImplicitAny}, strictNullChecks ${opts.strictNullChecks}, target ${ts.ScriptTarget[opts.target]}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///options.ts')));
    stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), {
        model,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
      }),
    );

    const report = (): void => {
      const markers = monaco.editor.getModelMarkers({ resource: model.uri });
      stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no errors');
    };
    stage.own(monaco.editor.onDidChangeMarkers(report));

    stage.toggle('noImplicitAny', {
      checked: false,
      onChange: (v) => {
        opts.noImplicitAny = v;
        apply();
      },
    });
    stage.toggle('strictNullChecks', {
      checked: false,
      onChange: (v) => {
        opts.strictNullChecks = v;
        apply();
      },
    });
    stage.select('target', {
      options: [
        { value: ts.ScriptTarget.ES5, label: 'ES5' },
        { value: ts.ScriptTarget.ES2020, label: 'ES2020' },
      ],
      value: ts.ScriptTarget.ES2020,
      onChange: (v) => {
        opts.target = v;
        apply();
      },
    });

    if (stage.preview) {
      stage.loop(async () => {
        opts.noImplicitAny = true;
        apply();
        await stage.wait(2200);
        opts.strictNullChecks = true;
        apply();
        await stage.wait(2200);
        opts.target = ts.ScriptTarget.ES5;
        apply();
        await stage.wait(2200);
        Object.assign(opts, { noImplicitAny: false, strictNullChecks: false, target: ts.ScriptTarget.ES2020 });
        apply();
        await stage.wait(2200);
      });
    }
  },
  { frame: true },
);
