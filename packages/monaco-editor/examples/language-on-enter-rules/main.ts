// onEnterRules: pressing Enter after "begin" indents, and a line starting "end" is moved back
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = 'begin';

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'blocks' });
    stage.own(monaco.languages.setMonarchTokensProvider('blocks', { tokenizer: { root: [[/\b(begin|end)\b/, 'keyword'], [/[a-z]+/, 'identifier']] } }));

    stage.own(
      monaco.languages.setLanguageConfiguration('blocks', {
        // The rule sees the text before the cursor when Enter is pressed
        onEnterRules: [{ beforeText: /^\s*begin\s*$/, action: { indentAction: monaco.languages.IndentAction.Indent } }],
        // Lines matching decreaseIndentPattern are outdented as you type them
        indentationRules: { increaseIndentPattern: /^\s*begin\s*$/, decreaseIndentPattern: /^\s*end\s*$/ },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: START,
        language: 'blocks',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        autoIndent: 'full',
        tabSize: 2,
        renderWhitespace: 'all',
      }),
    );
    const model = editor.getModel()!;
    stage.say('onEnterRules + indentationRules: Enter after "begin" indents, "end" outdents');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(800);
        await stage.type(editor, '\nrun');
        await stage.type(editor, '\nbegin\nstep\n');
        await stage.type(editor, 'end');
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Type a line "begin", press Enter, then type "end".' },
);
