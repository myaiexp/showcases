// The comments entry of a language configuration drives Toggle Line and Block Comment
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `set speed 4
set mode fast
go home
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'script' });
    stage.own(monaco.languages.setMonarchTokensProvider('script', { tokenizer: { root: [[/--.*$/, 'comment'], [/\{-[\s\S]*?-\}/, 'comment'], [/\b(set|go)\b/, 'keyword'], [/\d+/, 'number']] } }));

    stage.own(
      monaco.languages.setLanguageConfiguration('script', {
        // lineComment is what Ctrl+/ inserts; blockComment is the pair for Shift+Alt+A
        comments: { lineComment: '--', blockComment: ['{-', '-}'] },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'script', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("comments: { lineComment: '--', blockComment: ['{-', '-}'] }");

    const line = (): void => void editor.trigger('demo', 'editor.action.commentLine', {});
    const block = (): void => void editor.trigger('demo', 'editor.action.blockComment', {});
    stage.button('Toggle line comment', { onClick: line });
    stage.button('Toggle block comment', { onClick: block });

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setSelection(new monaco.Selection(1, 1, 2, 1));
        await stage.wait(1000);
        line();
        await stage.wait(1500);
        line();
        await stage.wait(900);
        editor.setSelection(new monaco.Selection(3, 1, 3, 8));
        block();
        await stage.wait(1600);
      });
    }
  },
  { frame: true, hint: 'Select lines, then Ctrl+/ (line) or Shift+Alt+A (block).' },
);
