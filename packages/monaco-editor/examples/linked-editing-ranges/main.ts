// registerLinkedEditingRangeProvider: edit an opening tag name and the closing one follows
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `<section>
  <title>Pie</title>
</section>
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'tags' });

    stage.own(
      monaco.languages.registerLinkedEditingRangeProvider('tags', {
        provideLinkedEditingRanges(model, position) {
          // Pair every <name> with its </name>, then see which pair the cursor is in
          const stack: monaco.Range[] = [];
          for (const m of model.findMatches('<(/?)(\\w+)>', false, true, false, null, true)) {
            const closing = m.matches![1] === '/';
            const start = m.range.startColumn + (closing ? 2 : 1);
            const name = new monaco.Range(m.range.startLineNumber, start, m.range.startLineNumber, start + m.matches![2]!.length);
            if (!closing) {
              stack.push(name);
              continue;
            }
            const open = stack.pop();
            if (open && (open.containsPosition(position) || name.containsPosition(position))) {
              return { ranges: [open, name], wordPattern: /\w+/ };
            }
          }
          return null;
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'tags',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        linkedEditing: true,
      }),
    );
    const model = editor.getModel()!;
    stage.say('linkedEditing: true + provideLinkedEditingRanges → { ranges }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 9 });
        await stage.wait(1200);
        await stage.type(editor, 's');
        await stage.wait(500);
        await stage.type(editor, 'ub');
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Click inside "title" in the opening tag and type: the closing tag changes too.' },
);
