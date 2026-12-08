// Hover from a JSON schema: title, description and markdownDescription of the key under the pointer
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `{
  "retries": 3,
  "timeout": "30s",
  "verbose": false
}`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'json', monaco.Uri.parse('file:///client.json')));

    monaco.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      schemas: [
        {
          uri: 'https://schemas.example/client.json',
          fileMatch: [model.uri.toString()],
          schema: {
            type: 'object',
            properties: {
              retries: { type: 'integer', title: 'Retries', description: 'How many times a failed call is repeated.', default: 3 },
              timeout: { type: 'string', markdownDescription: 'Give up after this long. Use **s** or **ms**, for example `30s`.' },
              verbose: { type: 'boolean', description: 'Log every request.' },
            },
          },
        },
      ],
    });

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );
    stage.say('hover text comes from title, description and markdownDescription');

    if (stage.preview) {
      const spots: [number, number][] = [
        [2, 6],
        [3, 6],
        [4, 6],
      ];
      let i = 0;
      stage.loop(async () => {
        const [lineNumber, column] = spots[i++ % spots.length]!;
        editor.setPosition({ lineNumber, column });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Hover over a key.' },
);
