// The brackets attribute and the '@brackets' token: matching pairs become delimiter tokens
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `calc (1 + [2 * {3}]) <<4>>
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'brackets' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('brackets', {
        // Each entry names the open text, the close text and the token class; this list replaces the default one
        brackets: [
          { open: '(', close: ')', token: 'delimiter.parenthesis' },
          { open: '[', close: ']', token: 'delimiter.square' },
          { open: '{', close: '}', token: 'delimiter.curly' },
          { open: '<<', close: '>>', token: 'delimiter.double' },
        ],
        tokenizer: {
          root: [
            [/[a-z]+/, 'keyword'],
            [/\d+/, 'number'],
            [/[+*]/, 'operator'],
            // '@brackets' looks the matched text up in the list above
            [/<<|>>|[()[\]{}]/, '@brackets'],
          ],
        },
      }),
    );

    // Matching in the editor comes from the language configuration, with the same pairs
    stage.own(monaco.languages.setLanguageConfiguration('brackets', { brackets: [['(', ')'], ['[', ']'], ['{', '}'], ['<<', '>>']] }));

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: START,
        language: 'brackets',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        matchBrackets: 'always',
        bracketPairColorization: { enabled: true },
      }),
    );
    const model = editor.getModel()!;
    const show = (): void => {
      const [tokens = []] = monaco.editor.tokenize(model.getLineContent(1), 'brackets');
      stage.info(tokens.filter((t) => t.type.startsWith('delimiter')).map((t) => `${model.getLineContent(1).slice(t.offset, t.offset + 2).trim()} → ${t.type}`).join('\n'));
    };
    show();
    stage.say("[/<<|>>|[()[\\]{}]/, '@brackets']");

    if (stage.preview) {
      const spots = [8, 13, 19, 24];
      let i = 0;
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 1, column: spots[i++ % spots.length]! });
        await stage.wait(1500);
      });
    }
  },
  { frame: true, hint: 'Move the cursor next to a bracket.' },
);
