// triggerCharacters and resolveCompletionItem: members after a dot, docs filled in lazily
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = 'oven.bake(180);\n';

const MEMBERS: Record<string, string[]> = {
  oven: ['preheat', 'bake', 'door'],
  timer: ['start', 'stop', 'elapsed'],
};

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'kitchen' });

    stage.own(
      monaco.languages.registerCompletionItemProvider('kitchen', {
        // Typing a "." opens the list without Ctrl+Space
        triggerCharacters: ['.'],
        provideCompletionItems(model, position, context) {
          const before = model.getValueInRange(new monaco.Range(position.lineNumber, 1, position.lineNumber, position.column));
          const owner = /(\w+)\.\w*$/.exec(before)?.[1];
          stage.info(`trigger: ${context.triggerKind === monaco.languages.CompletionTriggerKind.TriggerCharacter ? `character "${context.triggerCharacter}"` : 'invoked'}, owner: ${owner ?? '-'}`);
          const word = model.getWordUntilPosition(position);
          const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          const names = owner ? (MEMBERS[owner] ?? []) : Object.keys(MEMBERS);
          return {
            suggestions: names.map((name) => ({
              label: name,
              kind: owner ? monaco.languages.CompletionItemKind.Method : monaco.languages.CompletionItemKind.Variable,
              insertText: name,
              range,
            })),
          };
        },
        // Cheap labels first; the documentation is added when an item gets the focus
        resolveCompletionItem(item) {
          const label = typeof item.label === 'string' ? item.label : item.label.label;
          return { ...item, detail: 'resolved', documentation: `Docs for "${label}", loaded on demand.` };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'kitchen',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        quickSuggestions: { other: true, comments: false, strings: false },
      }),
    );
    const model = editor.getModel()!;
    stage.say('triggerCharacters: ["."] + resolveCompletionItem');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 1 });
        await stage.wait(700);
        await stage.type(editor, 'timer.');
        await stage.wait(1000);
        editor.trigger('demo', 'selectNextSuggestion', {});
        await stage.wait(1800);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(1200);
      });
    }
  },
  { frame: true, hint: 'Type "timer." or "oven." on a new line.' },
);
