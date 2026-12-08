// The TypeScript worker's getQuickInfoAtPosition, asked for whatever is under the cursor
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `const scores = new Map<string, number[]>();
function best(name: string) {
  const list = scores.get(name) ?? [];
  return Math.max(...list);
}
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, target: ts.ScriptTarget.ES2020 });

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///scores.ts')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );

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
    const ask = async (): Promise<void> => {
      const mine = ++seq;
      const position = editor.getPosition();
      if (!position) return;
      // The worker speaks in character offsets, not line and column
      const offset = model.getOffsetAt(position);
      const worker = await workerFor();
      const info = await worker.getQuickInfoAtPosition(model.uri.toString(), offset);
      if (mine !== seq || stage.disposed) return;
      const text = info ? (info.displayParts as { text: string }[]).map((p) => p.text).join('') : '(nothing here)';
      stage.info(`offset ${offset}\n${text}`);
      stage.say(text.split('\n')[0]!.slice(0, 70));
    };
    stage.own(editor.onDidChangeCursorPosition(() => void ask()));

    if (stage.preview) {
      const spots: [number, number][] = [
        [1, 7],
        [1, 30],
        [3, 22],
        [4, 10],
      ];
      let i = 0;
      stage.loop(async () => {
        const [lineNumber, column] = spots[i++ % spots.length]!;
        editor.setPosition({ lineNumber, column });
        await stage.wait(2000);
      });
    } else {
      editor.setPosition({ lineNumber: 1, column: 7 });
    }
  },
  { frame: true, hint: 'Click on names; the readout is the worker\'s answer for that position.' },
);
