// jsonDefaults.setDiagnosticsOptions with an inline schema: type, range, enum and required checks
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const GOOD = `{
  "name": "gateway",
  "port": 8080,
  "mode": "prod"
}`;
const BAD = `{
  "name": "gw",
  "port": 99999,
  "mode": "test",
  "color": "red"
}`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const model = stage.own(monaco.editor.createModel(BAD, 'json', monaco.Uri.parse('file:///service.json')));

    // The schema is given inline, and matched to this model by its URI
    const apply = (severity: 'error' | 'warning' | 'ignore'): void => {
      monaco.json.jsonDefaults.setDiagnosticsOptions({
        validate: true,
        schemaValidation: severity,
        schemas: [
          {
            uri: 'https://schemas.example/service.json',
            fileMatch: [model.uri.toString()],
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string', minLength: 3 },
                port: { type: 'integer', minimum: 1, maximum: 65535 },
                mode: { enum: ['dev', 'staging', 'prod'] },
              },
              required: ['name', 'port'],
              additionalProperties: false,
            },
          },
        ],
      });
      stage.say(`schemaValidation: '${severity}'`);
    };
    apply('warning');

    stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'valid');
      }),
    );
    stage.select('schemaValidation', {
      options: [
        { value: 'warning' as const, label: 'warning' },
        { value: 'error' as const, label: 'error' },
        { value: 'ignore' as const, label: 'ignore' },
      ],
      value: 'warning',
      onChange: apply,
    });

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(BAD);
        await stage.wait(3000);
        model.setValue(GOOD);
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Edit the values: the schema checks type, range, enum, required keys and extra keys.' },
);
