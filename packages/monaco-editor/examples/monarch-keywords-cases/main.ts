// cases with @keywords: one identifier rule that picks keyword, type, builtin or plain identifier
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `def total: int = 0
loop while total < 10 { show(total) }
const MAX = 3
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'cases' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('cases', {
        // Plain string arrays on the language object are what '@name' guards test against
        keywords: ['def', 'loop', 'while', 'if', 'else'],
        typeKeywords: ['int', 'bool', 'text'],
        builtins: ['show', 'read'],
        tokenizer: {
          root: [
            [
              /[a-zA-Z_]\w*/,
              {
                cases: {
                  '@keywords': 'keyword',
                  '@typeKeywords': 'type',
                  '@builtins': 'predefined',
                  // A guard that is a plain regex must match the whole word
                  '[A-Z_]+': 'constant',
                  '@default': 'identifier',
                },
              },
            ],
            [/\d+/, 'number'],
            [/[{}()<:=]/, 'delimiter'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { value: START, language: 'cases', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("cases: { '@keywords': …, '@typeKeywords': …, '[A-Z_]+': …, '@default': … }");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(900);
        await stage.type(editor, 'if show(MAX) text');
        await stage.wait(2200);
      });
    }
  },
  { frame: true },
);
