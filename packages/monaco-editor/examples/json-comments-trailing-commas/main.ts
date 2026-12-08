// Comments and trailing commas in JSON: severity options of the diagnostics
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `{
  // the editor's settings
  "fontSize": 14,
  "wordWrap": "on",
}`;

type Level = 'error' | 'warning' | 'ignore';
const LEVELS = [
  { value: 'error' as Level, label: 'error' },
  { value: 'warning' as Level, label: 'warning' },
  { value: 'ignore' as Level, label: 'ignore' },
];

export default monacoExample(
  import.meta.url,
  (stage) => {
    const state: { comments: Level; trailingCommas: Level } = { comments: 'error', trailingCommas: 'error' };

    // comments and trailingCommas each take a severity for what the document does
    const apply = (): void => {
      monaco.json.jsonDefaults.setDiagnosticsOptions({ validate: true, comments: state.comments, trailingCommas: state.trailingCommas });
      stage.say(`comments: '${state.comments}', trailingCommas: '${state.trailingCommas}'`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'json', monaco.Uri.parse('file:///settings.json')));
    stage.own(monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }));
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no markers');
      }),
    );

    stage.select('comments', { options: LEVELS, value: 'error' as Level, onChange: (v) => ((state.comments = v), apply()) });
    stage.select('trailingCommas', { options: LEVELS, value: 'error' as Level, onChange: (v) => ((state.trailingCommas = v), apply()) });

    if (stage.preview) {
      const steps: [Level, Level][] = [
        ['error', 'error'],
        ['ignore', 'warning'],
        ['warning', 'ignore'],
        ['ignore', 'ignore'],
      ];
      let i = 0;
      stage.loop(async () => {
        [state.comments, state.trailingCommas] = steps[i++ % steps.length]!;
        apply();
        await stage.wait(2400);
      });
    }
  },
  { frame: true },
);
