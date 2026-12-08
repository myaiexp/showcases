// registerReferenceProvider: Shift+F12 lists every use of a name in a peek view
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let flour = 500
let water = 300
mix flour water
bake flour
keep water
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'pantry-vars' });

    stage.own(
      monaco.languages.registerReferenceProvider('pantry-vars', {
        provideReferences(model, position) {
          const word = model.getWordAtPosition(position);
          if (!word) return [];
          // Every whole-word match is a reference, the declaration included
          return model.findMatches(`\\b${word.word}\\b`, false, true, true, null, false).map((m) => ({ uri: model.uri, range: m.range }));
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'pantry-vars',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    stage.say('provideReferences(model, position, context) → Location[]');

    if (stage.preview) {
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 1, column: 6 });
        await stage.wait(900);
        editor.trigger('demo', 'editor.action.referenceSearch.trigger', {});
        await stage.wait(2600);
        editor.trigger('demo', 'closeReferenceSearch', {});
        await stage.wait(700);
      });
    }
  },
  { frame: true, hint: 'Put the cursor on "flour" or "water" and press Shift+F12.' },
);
