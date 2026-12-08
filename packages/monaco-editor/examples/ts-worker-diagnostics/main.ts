// The TypeScript worker's own diagnostics: syntactic, semantic and suggestion lists with their codes
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let total: number = "ten";
function f(a: number {
  const spare = 1;
  return a;
}
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    ts.typescriptDefaults.setCompilerOptions({ allowNonTsExtensions: true, noUnusedLocals: true });

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///worker-diag.ts')));
    stage.own(monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }));

    const text = (d: { messageText: unknown }): string => (typeof d.messageText === 'string' ? d.messageText : String((d.messageText as { messageText: string }).messageText));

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
    const run = async (): Promise<void> => {
      const mine = ++seq;
      const worker = await workerFor();
      const uri = model.uri.toString();
      // Three lists, each straight from the language service
      const [syntactic, semantic, suggestion] = await Promise.all([worker.getSyntacticDiagnostics(uri), worker.getSemanticDiagnostics(uri), worker.getSuggestionDiagnostics(uri)]);
      if (mine !== seq || stage.disposed) return;
      const show = (name: string, list: typeof syntactic): string => `${name} (${list.length})\n${list.map((d) => `  TS${d.code} at ${d.start}: ${text(d)}`).join('\n')}`;
      stage.info([show('syntactic', syntactic), show('semantic', semantic), show('suggestion', suggestion)].join('\n'));
      stage.say(`${syntactic.length} syntactic, ${semantic.length} semantic, ${suggestion.length} suggestion`);
    };
    void run();
    stage.own(model.onDidChangeContent(() => stage.after(400, () => void run())));

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(2500);
        model.setValue(START.replace('{\n  const', ') {\n  const'));
        await stage.wait(2500);
      });
    }
  },
  { frame: true, hint: 'Fix the missing parenthesis and watch the lists change.' },
);
