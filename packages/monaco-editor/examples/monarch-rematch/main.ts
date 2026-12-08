// @rematch: leave a state without consuming the character that ended it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `margin: 12px 4em 0 8%;
width: 100% + gap;
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'units' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('units', {
        tokenizer: {
          root: [
            [/[a-z-]+(?=:)/, 'variable'],
            // After a number, look for a unit in its own state
            [/\d+/, 'number', '@unit'],
            [/[:;+]/, 'delimiter'],
            [/[a-z]+/, 'identifier'],
          ],
          unit: [
            [/px|em|rem|%/, { token: 'type', next: '@pop' }],
            // Anything else ends the state; '@rematch' hands that text back to "root"
            [/./, { token: '@rematch', next: '@pop' }],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'units', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("{ token: '@rematch', next: '@pop' }: the character is read again by root");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(900);
        await stage.type(editor, '\ntop: 3rem 7;');
        await stage.wait(2200);
      });
    }
  },
  { frame: true },
);
