// renderLineHighlight: none, gutter, line or all
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 12 }, (_, i) => `const item${i + 1} = ${i + 1};`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      renderLineHighlight: 'all',
      renderLineHighlightOnlyWhenFocus: false,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  editor.setPosition({ lineNumber: 4, column: 1 });

  type Mode = 'none' | 'gutter' | 'line' | 'all';
  const modes: Mode[] = ['none', 'gutter', 'line', 'all'];
  const apply = (mode: Mode): void => {
    editor.updateOptions({ renderLineHighlight: mode });
    stage.say(`renderLineHighlight: '${mode}'`);
  };
  stage.select<Mode>('renderLineHighlight', { options: modes.map((v) => ({ value: v, label: v })), value: 'all', onChange: apply });
  stage.toggle('onlyWhenFocus', { checked: false, onChange: (v) => editor.updateOptions({ renderLineHighlightOnlyWhenFocus: v }) });
  apply('all');

  if (stage.preview) {
    stage.loop(async () => {
      for (const m of modes) {
        apply(m);
        for (const line of [3, 7]) {
          editor.setPosition({ lineNumber: line, column: 1 });
          await stage.wait(700);
        }
      }
    });
  }
});
