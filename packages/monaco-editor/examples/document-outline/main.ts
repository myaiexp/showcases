// registerDocumentSymbolProvider: the symbols behind the quick outline (Ctrl+Shift+O)
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `chapter Starters
  dish soup
  dish salad
chapter Mains
  dish stew
  dish curry
chapter Desserts
  dish cake
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'menu' });

    const provider: monaco.languages.DocumentSymbolProvider = {
        displayName: 'menu',
        provideDocumentSymbols(model) {
          const chapters: monaco.languages.DocumentSymbol[] = [];
          for (let line = 1; line <= model.getLineCount(); line++) {
            const text = model.getLineContent(line);
            const hit = /^(\s*)(chapter|dish) (\w+)/.exec(text);
            if (!hit) continue;
            const range = new monaco.Range(line, 1, line, text.length + 1);
            const symbol: monaco.languages.DocumentSymbol = {
              name: hit[3]!,
              detail: hit[2]!,
              kind: hit[2] === 'chapter' ? monaco.languages.SymbolKind.Module : monaco.languages.SymbolKind.Function,
              tags: [],
              range,
              selectionRange: range,
              children: [],
            };
            // Dishes nest under the chapter before them
            if (hit[2] === 'chapter') chapters.push(symbol);
            else chapters.at(-1)?.children?.push(symbol);
          }
          return chapters;
        },
    };
    stage.own(monaco.languages.registerDocumentSymbolProvider('menu', provider));

    const editor = stage.own(
      monaco.editor.create(stage.pane({ label: 'menu', height: 260 }), {
        value: START,
        language: 'menu',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    const model = editor.getModel()!;

    // The symbols the provider returns, listed in a second pane (the quick outline itself needs focus)
    const tree = stage.own(
      monaco.editor.create(stage.pane({ label: 'symbols', height: 160 }), {
        value: '',
        language: 'plaintext',
        readOnly: true,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbers: 'off',
      }),
    );
    const list = async (): Promise<void> => {
      const symbols = (await provider.provideDocumentSymbols(model, new monaco.CancellationTokenSource().token)) ?? [];
      const kinds = monaco.languages.SymbolKind;
      tree.setValue(symbols.map((c) => `${kinds[c.kind]} ${c.name}\n${(c.children ?? []).map((d) => `  ${kinds[d.kind]} ${d.name}`).join('\n')}`).join('\n'));
    };
    void list();
    stage.own(model.onDidChangeContent(() => void list()));
    stage.say('provideDocumentSymbols → DocumentSymbol[] with children');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1500);
        model.applyEdits([{ range: new monaco.Range(9, 1, 9, 1), text: 'chapter Drinks\n  dish tea\n' }]);
        await stage.wait(2400);
      });
    } else {
      stage.button('Open the quick outline', { onClick: () => editor.trigger('demo', 'editor.action.quickOutline', {}) });
    }
  },
  { frame: true, hint: 'Press Ctrl+Shift+O (or the button) for the quick outline; the lower pane shows the raw symbols.' },
);
