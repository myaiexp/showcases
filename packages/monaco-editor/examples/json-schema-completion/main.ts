// Completion from a JSON schema: property names, enum values and defaultSnippets
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `{
  
}`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'json', monaco.Uri.parse('file:///deploy.json')));

    monaco.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      schemas: [
        {
          uri: 'https://schemas.example/deploy.json',
          fileMatch: [model.uri.toString()],
          schema: {
            type: 'object',
            properties: {
              region: { enum: ['north', 'south', 'east'], description: 'Where it runs' },
              replicas: { type: 'integer', default: 2 },
              debug: { type: 'boolean' },
              limits: {
                type: 'object',
                properties: { cpu: { type: 'number' }, memory: { type: 'string' } },
                // Snippets offered as one completion for the whole object
                defaultSnippets: [{ label: 'small limits', body: { cpu: 0.5, memory: '256Mi' } }],
              },
            },
          },
        },
      ],
    });

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2, quickSuggestions: { other: true, comments: false, strings: true } }),
    );
    stage.say('schema → property, enum and snippet completions');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 3 });
        await stage.wait(1800);
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(2000);
        editor.trigger('demo', 'selectNextSuggestion', {});
        await stage.wait(800);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(900);
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(2000);
      });
    }
  },
  { frame: true, hint: 'Put the cursor between the braces and press Ctrl+Space; try again after "region": .' },
);
