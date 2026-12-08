// Snippet completions: insertTextRules InsertAsSnippet with tab stops, placeholders and choices
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '// type "rec" or "step"\n';

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'recipe' });

    stage.own(
      monaco.languages.registerCompletionItemProvider('recipe', {
        provideCompletionItems(model, position) {
          const word = model.getWordUntilPosition(position);
          const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          // InsertAsSnippet makes insertText a snippet: ${n:default} tab stops, ${n|a,b|} choices, $0 the end
          const asSnippet = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;
          return {
            suggestions: [
              {
                label: 'rec',
                kind: monaco.languages.CompletionItemKind.Snippet,
                documentation: 'A recipe skeleton',
                insertText: 'recipe ${1:Name} {\n\tserves ${2:4}\n\t$0\n}',
                insertTextRules: asSnippet,
                range,
              },
              {
                label: 'step',
                kind: monaco.languages.CompletionItemKind.Snippet,
                documentation: 'A step with a choice of verb',
                insertText: '${1|mix,bake,chill|} ${2:ingredient} for ${3:10} min',
                insertTextRules: asSnippet,
                range,
              },
            ],
          };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'recipe',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    const model = editor.getModel()!;
    stage.say('insertTextRules: InsertAsSnippet, Tab jumps between ${1} ${2} $0');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(600);
        await stage.type(editor, 'rec');
        editor.trigger('demo', 'editor.action.triggerSuggest', {});
        await stage.wait(900);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(700);
        await stage.type(editor, 'Soup');
        editor.trigger('demo', 'jumpToNextSnippetPlaceholder', {});
        await stage.wait(600);
        await stage.type(editor, '2');
        editor.trigger('demo', 'jumpToNextSnippetPlaceholder', {});
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Type "rec" or "step", accept the snippet, then press Tab to move between the placeholders.' },
);
