// getTypeScriptWorker: ask the worker for a file's JavaScript output and show it live
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `class Cat {
  constructor(public name: string) {}
  greet = () => \`meow, \${this.name}\`;
}
const c = new Cat('Tom');
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, target: ts.ScriptTarget.ES2020 });

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///cat.ts')));
    stage.own(monaco.editor.create(stage.pane({ label: 'cat.ts', height: 190 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }));
    const out = stage.own(
      monaco.editor.create(stage.pane({ label: 'emitted', height: 190 }), { value: '', language: 'plaintext', readOnly: true, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );

    // The worker owns the TypeScript program: getEmitOutput compiles one file to JavaScript
    // The worker registers a moment after the first TypeScript model exists: retry until it does
    const workerFor = async (): Promise<monaco.typescript.TypeScriptWorker> => {
      for (;;) {
        try {
          const getWorker = await ts.getTypeScriptWorker();
          return await getWorker(model.uri);
        } catch {
          await stage.wait(200);
        }
      }
    };

    let seq = 0;
    const emit = async (): Promise<void> => {
      const mine = ++seq;
      const worker = await workerFor();
      const result = await worker.getEmitOutput(model.uri.toString());
      if (mine === seq && !stage.disposed) out.setValue(result.outputFiles.map((f) => f.text).join('\n') || '(nothing emitted)');
    };
    void emit();
    stage.own(model.onDidChangeContent(() => void emit()));

    // The options change reaches the worker asynchronously, so emit again shortly after
    const emitSoon = (): void => {
      stage.after(300, () => void emit());
    };

    stage.select('target', {
      options: [
        { value: ts.ScriptTarget.ES5, label: 'ES5' },
        { value: ts.ScriptTarget.ES2020, label: 'ES2020' },
      ],
      value: ts.ScriptTarget.ES2020,
      onChange: (target) => {
        ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, target });
        emitSoon();
      },
    });
    stage.say('worker.getEmitOutput(uri) → outputFiles[0].text');

    if (stage.preview) {
      let es5 = false;
      stage.loop(async () => {
        await stage.wait(2400);
        es5 = !es5;
        ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, target: es5 ? ts.ScriptTarget.ES5 : ts.ScriptTarget.ES2020 });
        emitSoon();
      });
    }
  },
  { frame: true, hint: 'Edit the class, or switch the target between ES5 and ES2020.' },
);
