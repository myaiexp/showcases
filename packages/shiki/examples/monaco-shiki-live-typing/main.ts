// Code is written into the model with applyEdits, and Shiki re-tokenizes every line as it changes
import { shikiToMonaco } from '@shikijs/monaco';
import { createHighlighter } from 'shiki';
import './style.css';
import { baseOptions, editorPane, shikiMonacoExample } from '../../shared/monaco-example.ts';

const program = `class Greeter
  def initialize(name)
    @name = name
  end

  def hello
    puts "Hello, #{@name}!"
  end
end
`;

export default shikiMonacoExample(
  import.meta.url,
  async (stage, monaco) => {
    const highlighter = stage.own(await createHighlighter({ themes: ['rose-pine'], langs: ['ruby'] }));
    monaco.languages.register({ id: 'ruby' });
    shikiToMonaco(highlighter, monaco);

    const editor = stage.own(
      monaco.editor.create(editorPane(stage, 'sm-editor'), {
        ...baseOptions(stage),
        value: '',
        language: 'ruby',
        theme: 'rose-pine',
      }),
    );
    const model = editor.getModel()!;
    const tag = stage.pane('sm-tag');

    // A programmatic edit, not a key press: applyEdits appends one character at the end of the model.
    const write = async () => {
      model.setValue('');
      for (const ch of program) {
        const end = model.getFullModelRange().getEndPosition();
        model.applyEdits([{ range: new monaco.Range(end.lineNumber, end.column, end.lineNumber, end.column), text: ch }]);
        editor.revealLine(model.getLineCount());
        tag.textContent = `${model.getLineCount()} lines, ${model.getValueLength()} characters`;
        await stage.wait(ch === '\n' ? 140 : 32);
      }
    };

    stage.say('The edit callback is Monaco\'s; Shiki is asked for tokens only for the lines that changed.');
    stage.button('Write again', { onClick: () => stage.play(write) });
    stage.play(async () => {
      for (;;) {
        await write();
        await stage.wait(2200);
      }
    });
  },
  { height: 320 },
);
