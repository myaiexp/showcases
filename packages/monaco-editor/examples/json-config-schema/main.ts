// A config file checked against an inline JSON Schema: errors, completions and hovers
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import { SCHEMA, START } from './schema.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // Associate the schema with files named server.json; the uri only names it, nothing is fetched
    monaco.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      allowComments: false,
      schemas: [{ uri: 'https://schemas.example/server.json', fileMatch: ['server.json'], schema: SCHEMA }],
    });
    const model = stage.own(monaco.editor.createModel(START, 'json', monaco.Uri.parse('file:///server.json')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 330 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );

    // The JSON worker validates against the schema and publishes markers
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'valid');
        stage.say(markers.length ? `${markers.length} problem(s): ${markers[0]!.message}` : 'valid against the schema');
      }),
    );

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1800);
        // Completions list the schema's properties, with their descriptions
        editor.setPosition({ lineNumber: 4, column: 21 });
        await stage.type(editor, '\n"', { cps: 10 });
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(2200);
        editor.trigger('demo', 'hideSuggestWidget', {});
        // Hovers show a property's description
        editor.setPosition({ lineNumber: 3, column: 5 });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Press Ctrl+Space inside the object for the schema’s properties; hover a key for its description' },
);
