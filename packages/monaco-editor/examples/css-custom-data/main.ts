// CSS custom data: your own properties and at-rules in completion and hover
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `.panel {
  
}
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    // Data providers add to (or, with useDefaultDataProvider: false, replace) the built-in CSS data
    monaco.css.cssDefaults.setOptions({
      validate: true,
      lint: { unknownProperties: 'ignore' },
      data: {
        useDefaultDataProvider: true,
        dataProviders: {
          ui: {
            version: 1.1,
            properties: [
              { name: 'elevation', description: 'How far the element floats above the page.', values: [{ name: 'low' }, { name: 'medium' }, { name: 'high' }] },
              { name: 'density', description: 'Spacing scale of the component.', values: [{ name: 'compact' }, { name: 'comfortable' }] },
            ],
            atDirectives: [{ name: '@token', description: 'Declares a design token.' }],
          },
        },
      },
    });

    const model = stage.own(monaco.editor.createModel(START, 'css', monaco.Uri.parse('file:///data.css')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }),
    );
    stage.say('data.dataProviders: { ui: { properties, atDirectives } }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 3 });
        await stage.wait(800);
        await stage.type(editor, 'elev');
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(1800);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(500);
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Type "elev" or "dens" inside the rule, then Ctrl+Space; hover the result.' },
);
