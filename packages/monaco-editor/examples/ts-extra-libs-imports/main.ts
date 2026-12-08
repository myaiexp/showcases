// Two models that import each other, and an extra lib that declares a module
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SHAPES = `export function area(w: number, h: number): number {
  return w * h;
}
`;
const SHAPES_RENAMED = SHAPES.replace('area', 'surface');

const MAIN = `import { area } from './shapes';
import { mix } from 'paint';
const a: number = area(3, 4);
const c: string = mix('red', 'blue');
`;

const PAINT = `declare module 'paint' {
  /** Mixes two colour names. */
  export function mix(a: string, b: string): string;
}`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    // Models only see each other when the worker syncs them all up front
    ts.typescriptDefaults.setEagerModelSync(true);
    ts.typescriptDefaults.setCompilerOptions({ target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.NodeJs, allowNonTsExtensions: true });
    // An extra lib is a .d.ts text every TypeScript model can use
    let lib = ts.typescriptDefaults.addExtraLib(PAINT, 'file:///node_modules/paint/index.d.ts');

    const shapes = stage.own(monaco.editor.createModel(SHAPES, 'typescript', monaco.Uri.parse('file:///shapes.ts')));
    const main = stage.own(monaco.editor.createModel(MAIN, 'typescript', monaco.Uri.parse('file:///main.ts')));
    for (const [model, label] of [[main, 'main.ts'], [shapes, 'shapes.ts']] as const) {
      stage.own(
        monaco.editor.create(stage.pane({ label, height: 200 }), {
          model,
          automaticLayout: true,
          fontSize: stage.font,
          minimap: { enabled: false },
          lineNumbersMinChars: 2,
        }),
      );
    }

    const report = (): void => {
      const markers = monaco.editor.getModelMarkers({ resource: main.uri });
      stage.info(markers.map((m) => `main.ts line ${m.startLineNumber}: ${m.message}`).join('\n') || 'main.ts: no errors');
    };
    stage.own(monaco.editor.onDidChangeMarkers(report));

    let hasLib = true;
    stage.button('Toggle the "paint" extra lib', {
      onClick: () => {
        if (hasLib) lib.dispose();
        else lib = ts.typescriptDefaults.addExtraLib(PAINT, 'file:///node_modules/paint/index.d.ts');
        hasLib = !hasLib;
      },
    });
    stage.own({ dispose: () => lib.dispose() });
    stage.say("import './shapes' (a model) and import 'paint' (an extra lib)");

    if (stage.preview) {
      stage.loop(async () => {
        shapes.setValue(SHAPES);
        await stage.wait(2000);
        shapes.setValue(SHAPES_RENAMED);
        await stage.wait(2500);
      });
    }
  },
  { frame: true, hint: 'Rename the exported function in shapes.ts and watch main.ts break.' },
);
