// Monarch states: next pushes a state, @pop returns, and include shares rules between states
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let name = "Ada" /* a note
spanning lines */ print name
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'states' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('states', {
        tokenizer: {
          root: [
            [/\b(let|print)\b/, 'keyword'],
            [/[a-z]\w*/, 'identifier'],
            // include copies the rules of another state in place
            { include: '@whitespace' },
            // The third item is the next state: "@string" pushes it
            [/"/, 'string', '@string'],
          ],
          string: [
            [/[^"]+/, 'string'],
            // "@pop" goes back to the state that pushed this one
            [/"/, 'string', '@pop'],
          ],
          whitespace: [
            [/\s+/, 'white'],
            [/\/\*/, 'comment', '@comment'],
          ],
          comment: [
            [/[^*]+/, 'comment'],
            [/\*\//, 'comment', '@pop'],
            [/\*/, 'comment'],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { value: START, language: 'states', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say('states: root, string, comment — "next" enters one, "@pop" leaves it');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 18 });
        await stage.wait(1500);
        // Deleting the comment's end leaves the state open: the rest turns into comment
        editor.setSelection(new monaco.Selection(2, 16, 2, 18));
        editor.trigger('demo', 'deleteLeft', {});
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Delete the "*/" that closes the comment: the open state runs on to the end.' },
);
