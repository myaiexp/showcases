// tokenPostfix: a suffix on every token name, so a theme can colour just this language
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `fn add a b
fn sub a b
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'lisp-ish' });

    let registration = { dispose() {} };
    stage.own({ dispose: () => registration.dispose() });
    const define = (tokenPostfix: string | undefined): void => {
      registration.dispose();
      registration = monaco.languages.setMonarchTokensProvider('lisp-ish', {
        // Without it the postfix is "." + the language id; '' leaves token names bare
        tokenPostfix,
        tokenizer: {
          root: [
            [/\bfn\b/, 'keyword'],
            [/[a-z]+/, 'identifier'],
          ],
        },
      });
      const [tokens = []] = monaco.editor.tokenize(START.split('\n')[0]!, 'lisp-ish');
      stage.info(tokens.map((t) => t.type).join('  '));
      stage.say(`tokenPostfix: ${tokenPostfix === undefined ? 'unset (".lisp-ish")' : JSON.stringify(tokenPostfix)}`);
    };

    // This rule matches only 'keyword.mine', so it applies when the postfix is ".mine"
    monaco.editor.defineTheme('postfix', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword.mine', foreground: 'ff6fa8', fontStyle: 'bold' },
        { token: 'identifier.mine', foreground: '7fd1ff' },
      ],
      colors: {},
    });
    define('.mine');

    stage.own(monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'lisp-ish', theme: 'postfix', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }));
    const options: [string | undefined, string][] = [
      ['.mine', '".mine"'],
      [undefined, 'unset'],
      ['', '""'],
    ];
    stage.select('tokenPostfix', { options: options.map(([value, label]) => ({ value, label })), value: '.mine', onChange: define });

    if (stage.preview) {
      let i = 0;
      stage.loop(async () => {
        await stage.wait(1800);
        define(options[++i % options.length]![0]);
      });
    }
  },
  { frame: true },
);
