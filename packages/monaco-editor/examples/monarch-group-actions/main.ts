// An array of actions: one token per capture group of a single regex
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `width = 120
color  =  "teal"
# a comment
height=40
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'groups' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('groups', {
        tokenizer: {
          root: [
            // Five groups, five actions: they must cover the whole match
            [/([a-z]+)(\s*)(=)(\s*)(\d+)/, ['variable', 'white', 'operator', 'white', 'number']],
            [/([a-z]+)(\s*)(=)(\s*)("[^"]*")/, ['variable', 'white', 'operator', 'white', 'string']],
            [/#.*$/, 'comment'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'groups', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("[/(name)(\\s*)(=)(\\s*)(\\d+)/, ['variable', 'white', 'operator', 'white', 'number']]");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(900);
        await stage.type(editor, 'depth = 7');
        await stage.wait(2400);
      });
    }
  },
  { frame: true },
);
