// goBack: match a little past the token, then back the input up so the next rule sees it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `name=Ada
role=admin
note=none
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'pairs' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('pairs', {
        tokenizer: {
          root: [
            // The "=" is matched so the key is known to be a key, then given back with goBack: 1
            [/[a-z]+=/, { token: 'variable', goBack: 1 }],
            [/=/, 'delimiter'],
            [/\w+/, 'string'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 180 }), { value: START, language: 'pairs', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("[/[a-z]+=/, { token: 'variable', goBack: 1 }] then [/=/, 'delimiter']");

    const show = (): void => {
      const line = model.getLineContent(editor.getPosition()?.lineNumber ?? 1);
      const [tokens = []] = monaco.editor.tokenize(line, 'pairs');
      stage.info(tokens.map((t, i) => `${JSON.stringify(line.slice(t.offset, tokens[i + 1]?.offset))} → ${t.type}`).join('\n'));
    };
    stage.own(editor.onDidChangeCursorPosition(show));
    show();

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(900);
        await stage.type(editor, 'port=80\nmode');
        await stage.wait(900);
        await stage.type(editor, '=dev');
        await stage.wait(2000);
      });
    }
  },
  { frame: true },
);
