// The smallest Monarch tokenizer: one state, four rules, token names the theme understands
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `// a tiny language
print "hello" 42
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'mini' });

    // A tokenizer is states of [regex, token] rules; the first rule that matches wins
    stage.own(
      monaco.languages.setMonarchTokensProvider('mini', {
        tokenizer: {
          root: [
            [/\/\/.*$/, 'comment'],
            [/"[^"]*"/, 'string'],
            [/\d+/, 'number'],
            [/\b(print|let)\b/, 'keyword'],
            [/[a-z]+/, 'identifier'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { value: START, language: 'mini', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say('setMonarchTokensProvider(id, { tokenizer: { root: [[regex, token]] } })');

    // What the tokenizer made of the current line
    const show = (): void => {
      const line = model.getLineContent(editor.getPosition()?.lineNumber ?? 1);
      const [tokens = []] = monaco.editor.tokenize(line, 'mini');
      stage.info(tokens.map((t, i) => `${JSON.stringify(line.slice(t.offset, tokens[i + 1]?.offset))} → ${t.type}`).join('\n'));
    };
    stage.own(editor.onDidChangeCursorPosition(show));
    stage.own(model.onDidChangeContent(show));
    show();

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(1000);
        await stage.type(editor, 'let total 7 // done');
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Type in the editor; the readout lists the tokens of the current line.' },
);
