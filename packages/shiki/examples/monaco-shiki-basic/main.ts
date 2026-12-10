// A Monaco editor whose colours come from Shiki's Vitesse theme and Python grammar, typing a function in as it loops
import { shikiToMonaco } from '@shikijs/monaco';
import { createHighlighter } from 'shiki';
import './style.css';
import { baseOptions, editorPane, shikiMonacoExample, typeText } from '../../shared/monaco-example.ts';

const start = `import math

def area(r: float) -> float:`;
const full = `    """Area of a circle."""
    return math.pi * r ** 2
`;
// Typed through key events, so Monaco indents each line itself: no leading spaces here.
const typed = `
"""Area of a circle."""
return math.pi * r ** 2
`;

export default shikiMonacoExample(
  import.meta.url,
  async (stage, monaco) => {
    const highlighter = stage.own(await createHighlighter({ themes: ['vitesse-dark'], langs: ['python'] }));

    // Only languages Monaco has registered are highlighted. Python is built in; this is
    // what the docs do for each language the highlighter loaded.
    monaco.languages.register({ id: 'python' });
    // Defines every loaded theme in Monaco and replaces Monaco's tokenizer for the registered languages.
    shikiToMonaco(highlighter, monaco);

    const editor = stage.own(
      monaco.editor.create(editorPane(stage, 'sm-editor'), {
        ...baseOptions(stage),
        value: stage.preview ? start : `${start}\n${full}`,
        language: 'python',
        theme: 'vitesse-dark',
      }),
    );
    const model = editor.getModel()!;
    stage.say('Every colour here is Shiki\'s: the grammar tokenizes each line, the theme\'s rules colour the tokens.');

    const retype = async () => {
      model.setValue(start);
      editor.setPosition(model.getFullModelRange().getEndPosition());
      await typeText(stage, editor, typed, stage.preview ? 22 : 30);
    };
    stage.button('Type it again', { onClick: () => stage.play(retype) });
    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await retype();
          await stage.wait(1800);
        }
      });
    }
  },
  { height: 320 },
);
