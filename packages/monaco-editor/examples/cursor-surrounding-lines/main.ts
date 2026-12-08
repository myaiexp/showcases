// cursorSurroundingLines: context lines kept around the cursor while moving
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 60 }, (_, i) => `line ${i + 1}`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'plaintext',
      cursorSurroundingLines: 5,
      cursorSurroundingLinesStyle: 'default',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  let lines = 5;
  const apply = (): void => {
    editor.updateOptions({ cursorSurroundingLines: lines });
    stage.say(`cursorSurroundingLines: ${lines}`);
  };
  stage.slider('cursorSurroundingLines', { min: 0, max: 8, step: 1, value: 5, onInput: (v) => ((lines = v), apply()) });
  stage.select<'default' | 'all'>('style', {
    options: [{ value: 'default', label: 'default (keyboard)' }, { value: 'all', label: 'all (mouse too)' }],
    value: 'default',
    onChange: (v) => editor.updateOptions({ cursorSurroundingLinesStyle: v }),
  });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const n of [0, 6]) {
        lines = n;
        apply();
        editor.setPosition({ lineNumber: 1, column: 1 });
        editor.revealLine(1);
        // Arrow-down moves the cursor; the editor scrolls early when lines > 0
        for (let i = 0; i < 16; i++) {
          editor.trigger('demo', 'cursorDown', {});
          await stage.wait(140);
        }
        await stage.wait(500);
      }
    });
  }
});
