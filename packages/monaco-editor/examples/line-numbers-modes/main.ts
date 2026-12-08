// lineNumbers: on, off, relative or interval numbering in the gutter
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 40 }, (_, i) => `const row${i + 1} = ${i + 1};`).join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // One model, one editor, line numbers on by default
    const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///line-numbers-modes/main.js')));
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        model,
        lineNumbers: 'on',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    type Mode = 'on' | 'off' | 'relative' | 'interval';
    const modes: Mode[] = ['on', 'relative', 'interval', 'off'];
    // Switching the mode is one updateOptions call
    const apply = (mode: Mode): void => {
      editor.updateOptions({ lineNumbers: mode });
      stage.say(`lineNumbers: '${mode}'`);
      stage.info(`lineNumbers: '${mode}'`);
    };

    stage.select<Mode>('lineNumbers', {
      options: modes.map((m) => ({ value: m, label: m })),
      value: 'relative',
      onChange: apply,
    });
    apply('relative');
    editor.setPosition({ lineNumber: 12, column: 1 });

    if (stage.preview) {
      // Cycle the modes, moving the cursor so relative numbers visibly change
      stage.loop(async () => {
        for (const mode of modes) {
          apply(mode);
          for (const line of [6, 14, 20]) {
            editor.setPosition({ lineNumber: line, column: 1 });
            await stage.wait(550);
          }
        }
      });
    }
  },
  { hint: 'Pick a mode, then click different lines: relative counts away from the cursor line.' },
);
