// IEditorDecorationsCollection: set, append, clear and read back
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['alpha beta gamma', 'delta epsilon zeta', 'eta theta iota', 'kappa lambda mu'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        value: CODE,
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const collection = editor.createDecorationsCollection();
    // The collection fires when the model edits move or change its ranges
    stage.own(
      collection.onDidChange(() => {
        const ranges = Array.from({ length: collection.length }, (_, i) => collection.getRange(i)!.toString());
        stage.say(`collection.length = ${collection.length}`);
        stage.info(ranges.join('\n') || 'empty');
      }),
    );

    let next = 1;
    const addWord = (): void => {
      const line = ((next - 1) % 4) + 1;
      // append adds to the collection and returns the new ids
      collection.append([{ range: new monaco.Range(line, 1, line, 6), options: { inlineClassName: 'ce-mark' } }]);
      next++;
    };
    stage.button('append()', { onClick: addWord });
    stage.button('clear()', { onClick: () => collection.clear() });
    stage.button('Insert text at top', { onClick: () => editor.executeEdits('ui', [{ range: new monaco.Range(1, 1, 1, 1), text: '>> ' }]) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        collection.clear();
        for (let i = 0; i < 4; i++) {
          addWord();
          await stage.wait(600);
        }
        editor.executeEdits('demo', [{ range: new monaco.Range(1, 1, 1, 1), text: '>> ' }]);
        await stage.wait(1400);
        collection.clear();
        await stage.wait(800);
        next = 1;
      });
    }
  },
);
