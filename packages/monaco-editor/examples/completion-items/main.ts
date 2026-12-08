// registerCompletionItemProvider: items with kinds, details and docs for a tiny pantry language
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '// Press Ctrl+Space\n';

export default monacoExample(
  import.meta.url,
  (stage) => {
    // A language id of our own for the provider to attach to
    monaco.languages.register({ id: 'pantry' });
    const kind = monaco.languages.CompletionItemKind;
    const ITEMS = [
      { label: 'banana', kind: kind.Value, detail: 'fruit', documentation: 'Ripe when spotted.' },
      { label: 'bake', kind: kind.Function, detail: '(minutes: number)', documentation: 'Put the tray in the oven.' },
      { label: 'bread', kind: kind.Class, detail: 'class Bread', documentation: 'A loaf with a crust.' },
      { label: 'butter', kind: kind.Constant, detail: 'const', documentation: 'Always salted.' },
      { label: 'bowl', kind: kind.Variable, detail: 'let bowl', documentation: 'Mix in here.' },
      { label: 'brown', kind: kind.Color, detail: '#8b5a2b', documentation: 'The colour of a good crust.' },
      { label: 'break', kind: kind.Keyword, detail: 'keyword', documentation: 'Leave the kitchen.' },
      { label: 'batch.txt', kind: kind.File, detail: 'file', documentation: 'Last week\'s recipe.' },
    ];

    stage.own(
      monaco.languages.registerCompletionItemProvider('pantry', {
        provideCompletionItems(model, position) {
          // The word being typed is what the chosen item replaces
          const word = model.getWordUntilPosition(position);
          const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          return { suggestions: ITEMS.map((item) => ({ ...item, insertText: item.label, range })) };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'pantry',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        suggest: { showIcons: true },
      }),
    );
    const model = editor.getModel()!;
    stage.say('CompletionItem { label, kind, detail, documentation, insertText, range }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(700);
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(900);
        for (let i = 0; i < 4; i++) {
          editor.trigger('demo', 'selectNextSuggestion', {});
          await stage.wait(700);
        }
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(1200);
      });
    }
  },
  { frame: true, hint: 'Press Ctrl+Space or type a letter: each item has its own kind icon and docs.' },
);
