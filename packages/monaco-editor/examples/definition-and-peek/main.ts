// registerDefinitionProvider: go to definition (F12) and the inline peek view (Alt+F12)
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `def greet {
  say hello
}
def cheer {
  say hooray
}

run greet
run cheer
run greet
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'macros' });

    stage.own(
      monaco.languages.registerDefinitionProvider('macros', {
        provideDefinition(model, position) {
          const word = model.getWordAtPosition(position);
          if (!word) return null;
          // The definition is the line that says "def <word>"
          const match = model.findMatches(`^def ${word.word}\\b`, false, true, false, null, false)[0];
          if (!match) return null;
          return { uri: model.uri, range: new monaco.Range(match.range.startLineNumber, 5, match.range.endLineNumber, match.range.endColumn) };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'macros',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    stage.say('provideDefinition(model, position) → { uri, range }');

    if (stage.preview) {
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 8, column: 8 });
        await stage.wait(900);
        editor.trigger('demo', 'editor.action.peekDefinition', {});
        await stage.wait(2400);
        editor.trigger('demo', 'closeReferenceSearch', {});
        await stage.wait(700);
        editor.setPosition({ lineNumber: 9, column: 8 });
        await stage.wait(300);
      });
    }
  },
  { frame: true, hint: 'Ctrl+click or press F12 on a name after "run"; Alt+F12 peeks.' },
);
