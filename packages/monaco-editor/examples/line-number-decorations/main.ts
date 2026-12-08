// lineNumberClassName: highlighted line numbers with a hover note
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = Array.from({ length: 10 }, (_, i) => `process(${i + 1});`).join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const collection = editor.createDecorationsCollection();
    const show = (lines: number[]): void => {
      collection.set(
        lines.map((l) => ({
          range: new monaco.Range(l, 1, l, 1),
          options: { lineNumberClassName: 'ln-hot', lineNumberHoverMessage: { value: `Line ${l} ran **${l * 12}** times` } },
        })),
      );
      stage.say(`lineNumberClassName on lines ${lines.join(', ') || '(none)'}`);
    };
    show([2, 5, 8]);

    if (stage.preview) {
      stage.loop(async () => {
        for (const lines of [[2, 5, 8], [1, 4], [3, 6, 7, 9], []]) {
          show(lines);
          await stage.wait(1500);
        }
      });
    }
  },
  { hint: 'Hover the highlighted line numbers.' },
);
