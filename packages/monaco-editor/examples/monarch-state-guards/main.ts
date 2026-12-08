// Guards on the state: $S2 names the open tag, and "$1==$S2" accepts only the matching close
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `<a>one <b>two</b> three</a>
<a>mixed up</b>
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'markup' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('markup', {
        tokenizer: {
          root: [
            // The state becomes "element.<name>": $1 is the captured name
            [/<(\w+)>/, { token: 'tag', next: '@element.$1' }],
            [/[^<]+/, ''],
          ],
          // States split at dots, so "element.a" is handled by the "element" rules
          element: [
            [/<(\w+)>/, { token: 'tag', next: '@element.$1' }],
            [
              /<\/(\w+)>/,
              {
                cases: {
                  // $S2 is the second part of the state name: the tag that is open
                  '$1==$S2': { token: 'tag', next: '@pop' },
                  '@default': 'invalid',
                },
              },
            ],
            [/[^<]+/, 'string'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'markup', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("{ cases: { '$1==$S2': pop, '@default': 'invalid' } }");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(2000);
        // Fix the second line: its close now matches
        model.applyEdits([{ range: new monaco.Range(2, 17, 2, 17), text: '' }, { range: new monaco.Range(2, 15, 2, 16), text: 'a' }]);
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Make the closing tag on line 2 match its opening tag.' },
);
