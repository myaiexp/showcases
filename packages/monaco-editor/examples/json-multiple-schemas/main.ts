// Several schemas at once: fileMatch globs pick the schema by each model's file name
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      schemas: [
        {
          uri: 'https://schemas.example/package.json',
          fileMatch: ['package.json'],
          schema: { type: 'object', properties: { name: { type: 'string' }, version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+$' } }, required: ['name', 'version'] },
        },
        {
          uri: 'https://schemas.example/palette.json',
          fileMatch: ['*palette.json'],
          schema: { type: 'object', additionalProperties: { type: 'string', pattern: '^#[0-9a-f]{6}$' } },
        },
      ],
    });

    const pkg = stage.own(monaco.editor.createModel('{\n  "name": "demo",\n  "version": "one"\n}', 'json', monaco.Uri.parse('file:///app/package.json')));
    const palette = stage.own(monaco.editor.createModel('{\n  "sky": "#4aa3ff",\n  "sun": "yellow"\n}', 'json', monaco.Uri.parse('file:///app/palette.json')));
    for (const [model, label] of [[pkg, 'package.json'], [palette, 'palette.json']] as const) {
      stage.own(monaco.editor.create(stage.pane({ label, height: 170 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }));
    }
    stage.say('fileMatch: ["package.json"] and ["*palette.json"]');
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const all = [pkg, palette].flatMap((m) => monaco.editor.getModelMarkers({ resource: m.uri }).map((x) => `${m.uri.path.split('/').pop()} line ${x.startLineNumber}: ${x.message}`));
        stage.info(all.join('\n') || 'both valid');
      }),
    );

    if (stage.preview) {
      stage.loop(async () => {
        pkg.setValue('{\n  "name": "demo",\n  "version": "one"\n}');
        await stage.wait(2500);
        pkg.setValue('{\n  "name": "demo",\n  "version": "1.0.0"\n}');
        await stage.wait(2200);
      });
    }
  },
  { frame: true },
);
