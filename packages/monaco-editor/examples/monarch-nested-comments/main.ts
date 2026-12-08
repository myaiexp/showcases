// Nested block comments with @push and @pop: the comment ends only when every level is closed
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `val a = 1
(* outer (* inner *) still outer *)
val b = 2
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'nested' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('nested', {
        tokenizer: {
          root: [
            [/\bval\b/, 'keyword'],
            [/[a-z]\w*/, 'identifier'],
            [/\d+/, 'number'],
            [/=/, 'operator'],
            [/\(\*/, 'comment', '@comment'],
          ],
          comment: [
            [/[^(*]+/, 'comment'],
            // "@push" stays in this state but remembers one more level
            [/\(\*/, 'comment', '@push'],
            // each "@pop" gives one level back
            [/\*\)/, 'comment', '@pop'],
            [/[(*]/, 'comment'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { value: START, language: 'nested', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("[/\\(\\*/, 'comment', '@push'] and [/\\*\\)/, 'comment', '@pop']");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1500);
        // Remove the inner close: the outer comment now swallows the rest
        model.applyEdits([{ range: new monaco.Range(2, 17, 2, 20), text: '' }]);
        await stage.wait(2200);
        model.applyEdits([{ range: new monaco.Range(2, 17, 2, 17), text: ' *)' }]);
        await stage.wait(1500);
      });
    }
  },
  { frame: true, hint: 'Delete one "*)": the line below turns into comment.' },
);
