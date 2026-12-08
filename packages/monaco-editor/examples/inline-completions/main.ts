// registerInlineCompletionsProvider: grey ghost text that Tab accepts
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '';

const PHRASES = ['Thanks for your message, I will reply tomorrow.', 'Best regards,\nMaya', 'Looking forward to the meeting.'];

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'mail' });

    stage.own(
      monaco.languages.registerInlineCompletionsProvider('mail', {
        provideInlineCompletions(model, position) {
          const typed = model.getValueInRange(new monaco.Range(position.lineNumber, 1, position.lineNumber, position.column));
          // A phrase that starts with what is typed on this line is offered as ghost text
          const items = PHRASES.filter((p) => typed.length >= 2 && p.startsWith(typed)).map((insertText) => ({
            insertText,
            range: new monaco.Range(position.lineNumber, 1, position.lineNumber, position.column),
          }));
          return { items };
        },
        disposeInlineCompletions() {},
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'mail',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        inlineSuggest: { enabled: true },
        wordWrap: 'on',
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideInlineCompletions → { items: [{ insertText, range }] }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 1, column: 1 });
        await stage.wait(700);
        await stage.type(editor, 'Than');
        editor.trigger('demo', 'editor.action.inlineSuggest.trigger', {});
        await stage.wait(2000);
        editor.trigger('demo', 'editor.action.inlineSuggest.commit', {});
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Type "Than" or "Best" and press Tab to accept the grey text.' },
);
