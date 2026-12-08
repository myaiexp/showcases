// The TypeScript service in a worker: completions from an extra lib, hovers and live errors
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const LIB = `
/** A small sound-synth API, declared for the editor only. */
declare namespace synth {
  /** Plays a note. \`freq\` in hertz, \`ms\` how long. */
  function play(freq: number, ms?: number): Promise<void>;
  /** Waits between notes. */
  function rest(ms: number): Promise<void>;
  /** The notes of an equal-tempered scale from A4. */
  const notes: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G', number>;
}`;

const START = `// Try: synth.  (completions come from the extra lib)
async function tune(): Promise<void> {
  await synth.play(synth.notes.A, 200);
  await synth.rest("100");
}
`;

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // Extra declarations join every TypeScript model in this window
    monaco.typescript.typescriptDefaults.addExtraLib(LIB, 'file:///synth.d.ts');
    monaco.typescript.typescriptDefaults.setCompilerOptions({ target: monaco.typescript.ScriptTarget.ES2020, strict: true });

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///tune.ts')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 380 }), {
        model,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
        quickSuggestions: true,
      }),
    );

    // Errors arrive as markers once the worker has checked the file
    const report = (): void => {
      const markers = monaco.editor.getModelMarkers({ resource: model.uri });
      stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no errors');
      stage.say(markers.length ? `${markers.length} error: ${markers[0]!.message}` : 'No errors');
    };
    stage.own(monaco.editor.onDidChangeMarkers(report));

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 4, column: 28 });
        await stage.wait(1200);
        await stage.type(editor, '\n  await synth.');
        await stage.wait(300);
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(2200);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(600);
        editor.setPosition({ lineNumber: 3, column: 18 });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2800);
      });
    }
  },
  { frame: true },
);
