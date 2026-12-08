// defaultToken: 'invalid' paints everything the tokenizer has no rule for, to find gaps early
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let price = 12 # not handled yet
let rate = 3 @ 4;
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'gaps' });

    let registration = { dispose() {} };
    stage.own({ dispose: () => registration.dispose() });
    const define = (defaultToken: string): void => {
      registration.dispose();
      registration = monaco.languages.setMonarchTokensProvider('gaps', {
        // Characters no rule matches get this token; the default is 'source'
        defaultToken,
        tokenizer: {
          root: [
            [/\blet\b/, 'keyword'],
            [/[a-z]+/, 'identifier'],
            [/\d+/, 'number'],
            [/[=;]/, 'delimiter'],
            [/\s+/, 'white'],
          ],
        },
      });
      stage.say(`defaultToken: '${defaultToken}'`);
    };
    define('invalid');

    stage.own(monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'gaps', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }));
    stage.select('defaultToken', {
      options: [
        { value: 'invalid', label: 'invalid' },
        { value: 'source', label: 'source' },
      ],
      value: 'invalid',
      onChange: define,
    });

    if (stage.preview) {
      let invalid = true;
      stage.loop(async () => {
        await stage.wait(2000);
        invalid = !invalid;
        define(invalid ? 'invalid' : 'source');
      });
    }
  },
  { frame: true },
);
