// registerDocumentHighlightProvider: occurrences of the word under the cursor, writes in a stronger colour
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `x = 1
y = x + 2
x = x * y
print x
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'vars' });

    const provider: monaco.languages.DocumentHighlightProvider = {
        provideDocumentHighlights(model, position) {
          const word = model.getWordAtPosition(position);
          if (!word) return [];
          return model.findMatches(`\\b${word.word}\\b`, false, true, true, null, false).map((m) => {
            // A name followed by "=" is written, any other use is only read
            const written = /^\s*=(?!=)/.test(model.getLineContent(m.range.startLineNumber).slice(m.range.endColumn - 1));
            return { range: m.range, kind: written ? monaco.languages.DocumentHighlightKind.Write : monaco.languages.DocumentHighlightKind.Read };
          });
        },
    };
    stage.own(monaco.languages.registerDocumentHighlightProvider('vars', provider));

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'vars',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        occurrencesHighlight: 'singleFile',
      }),
    );
    stage.say('provideDocumentHighlights → { range, kind: Read | Write }');

    const marks = editor.createDecorationsCollection();
    if (stage.preview) {
      const spots: [number, number][] = [
        [1, 1],
        [3, 6],
        [2, 1],
      ];
      let i = 0;
      stage.loop(async () => {
        const [lineNumber, column] = spots[i++ % spots.length]!;
        editor.setPosition({ lineNumber, column });
        // An unfocused card never asks for highlights, so it draws the provider's answer itself
        const found = (await provider.provideDocumentHighlights(editor.getModel()!, editor.getPosition()!, new monaco.CancellationTokenSource().token)) ?? [];
        marks.set(found.map((h) => ({ range: h.range, options: { className: h.kind === monaco.languages.DocumentHighlightKind.Write ? 'wordHighlightStrong' : 'wordHighlight' } })));
        await stage.wait(1600);
      });
    }
  },
  { frame: true, hint: 'Click on x or y.' },
);
