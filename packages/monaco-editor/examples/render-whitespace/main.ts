// renderWhitespace: none, boundary, selection, trailing, all
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['function  spaced( a,  b ) {', '\tif (a)  {   ', '\t\treturn a +   b;  ', '\t}', '}   '].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      renderWhitespace: 'all',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  type Mode = 'none' | 'boundary' | 'selection' | 'trailing' | 'all';
  const modes: Mode[] = ['none', 'boundary', 'selection', 'trailing', 'all'];
  const apply = (mode: Mode): void => {
    editor.updateOptions({ renderWhitespace: mode });
    stage.say(`renderWhitespace: '${mode}'`);
  };
  stage.select<Mode>('renderWhitespace', { options: modes.map((m) => ({ value: m, label: m })), value: 'all', onChange: apply });
  apply('all');
  // 'selection' only draws whitespace inside the selection
  editor.setSelection(new monaco.Selection(2, 1, 3, 12));

  if (stage.preview) {
    stage.loop(async () => {
      for (const m of modes) {
        apply(m);
        await stage.wait(1500);
      }
    });
  }
});
