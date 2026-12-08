// HTML custom data: your own tags, attributes and value sets in completion and hover
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `<div>
  
</div>
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    // A provider is plain data: tags, their attributes and the values an attribute accepts
    monaco.html.htmlDefaults.setOptions({
      data: {
        useDefaultDataProvider: true,
        dataProviders: {
          widgets: {
            version: 1.1,
            tags: [
              {
                name: 'my-card',
                description: 'A raised card with a title.',
                attributes: [
                  { name: 'variant', description: 'The card style.', valueSet: 'variants' },
                  { name: 'heading', description: 'Text shown at the top.' },
                ],
              },
              { name: 'my-badge', description: 'A small round label.', attributes: [{ name: 'count', description: 'The number shown.' }] },
            ],
            valueSets: [{ name: 'variants', values: [{ name: 'flat' }, { name: 'raised' }, { name: 'outlined' }] }],
          },
        },
      },
    });

    const model = stage.own(monaco.editor.createModel(START, 'html', monaco.Uri.parse('file:///custom.html')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );
    stage.say('data.dataProviders.widgets: { tags, valueSets }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 3 });
        await stage.wait(800);
        await stage.type(editor, '<my-');
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(1800);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(400);
        await stage.type(editor, ' var');
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(2000);
      });
    }
  },
  { frame: true, hint: 'Type "<my-" and Ctrl+Space; inside the tag complete "variant".' },
);
