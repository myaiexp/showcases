// occurrencesHighlight and selectionHighlight: other matches marked in the text
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const total = price * count;', 'console.log(total);', 'return total + total;', 'const count = 2;'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      occurrencesHighlight: 'singleFile',
      selectionHighlight: true,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  editor.setSelection(new monaco.Selection(1, 7, 1, 12));

  const s = { occ: 'singleFile' as 'off' | 'singleFile' | 'multiFile', sel: true };
  const apply = (): void => {
    editor.updateOptions({ occurrencesHighlight: s.occ, selectionHighlight: s.sel });
    stage.say(`occurrencesHighlight: '${s.occ}', selectionHighlight: ${s.sel}`);
  };
  stage.select<typeof s.occ>('occurrencesHighlight', { options: (['off', 'singleFile', 'multiFile'] as const).map((v) => ({ value: v, label: v })), value: 'singleFile', onChange: (v) => ((s.occ = v), apply()) });
  const t = stage.toggle('selectionHighlight', { checked: true, onChange: (v) => ((s.sel = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [occ, sel] of [['singleFile', true], ['off', true], ['singleFile', false], ['off', false]] as const) {
        s.occ = occ;
        s.sel = sel;
        t?.set(sel);
        apply();
        // Select "total" on line 1: other "total"s light up
        editor.setSelection(new monaco.Selection(1, 7, 1, 12));
        await stage.wait(1700);
      }
    });
  }
});
