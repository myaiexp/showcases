// Attributes inside regexes: @escapes and @symbols are expanded where the rules use them
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `say "tab\\there, \\u0041, bad \\q"
x := a <= b && c
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'attrs' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('attrs', {
        operators: [':=', '<=', '>=', '&&', '||'],
        // A regex attribute is written once and referenced as @name in the rules
        escapes: /\\(?:[nrt\\"]|u[0-9A-Fa-f]{4})/,
        symbols: /[=><!&|:]+/,
        tokenizer: {
          root: [
            [/[a-z]+/, 'identifier'],
            [/@symbols/, { cases: { '@operators': 'operator', '@default': 'delimiter' } }],
            [/"/, 'string', '@string'],
            [/\s+/, 'white'],
          ],
          string: [
            [/[^\\"]+/, 'string'],
            [/@escapes/, 'string.escape'],
            [/\\./, 'string.escape.invalid'],
            [/"/, 'string', '@pop'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'attrs', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say('escapes: /\\\\(?:…)/ is used as [/@escapes/, "string.escape"]');
    stage.info('Valid escapes are string.escape; an unknown one such as \\q is string.escape.invalid.');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 1 });
        await stage.wait(900);
        await stage.type(editor, 'say "a\\n\\z"\n');
        await stage.wait(2400);
      });
    }
  },
  { frame: true },
);
