// setModeConfiguration: turn single TypeScript language features (hovers, diagnostics, completions) off
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `const speed: number = "fast";
console.log(speed.toFixed(1));
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    const mode = { diagnostics: true, hovers: true, completionItems: true, inlayHints: true };

    // Each flag switches one built-in provider; the rest of the service stays registered
    const apply = (): void => {
      ts.typescriptDefaults.setModeConfiguration({ ...mode });
      stage.say(`modeConfiguration: ${Object.entries(mode).map(([k, v]) => `${k} ${v ? 'on' : 'off'}`).join(', ')}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///mode.ts')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no markers');
      }),
    );

    for (const key of Object.keys(mode) as (keyof typeof mode)[]) {
      stage.toggle(key, { checked: true, onChange: (v) => ((mode[key] = v), apply()) });
    }

    if (stage.preview) {
      editor.setPosition({ lineNumber: 2, column: 15 });
      stage.loop(async () => {
        mode.hovers = true;
        mode.diagnostics = true;
        apply();
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2800);
        mode.hovers = false;
        mode.diagnostics = false;
        apply();
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2400);
      });
    }
  },
  { frame: true },
);
