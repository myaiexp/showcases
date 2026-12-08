// fontLigatures: => and !== joined into single glyphs when the font supports it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const add = (a, b) => a + b;', 'if (a !== b && c >= d || e <= f) {', '  x ||= y; z ??= w; // -> <- == ===', '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      fontFamily: 'ui-monospace, "Cascadia Code", "Fira Code", "JetBrains Mono", monospace',
      fontLigatures: true,
      fontWeight: '400',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const apply = (ligatures: boolean | string, weight: string): void => {
    editor.updateOptions({ fontLigatures: ligatures, fontWeight: weight });
    stage.say(`fontLigatures: ${JSON.stringify(ligatures)}, fontWeight: '${weight}'`);
  };
  let weight = '400';
  let lig: boolean | string = true;
  const t = stage.toggle('fontLigatures', { checked: true, onChange: (v) => apply((lig = v), weight) });
  stage.select('fontWeight', {
    options: ['300', '400', '600', '800'].map((v) => ({ value: v, label: v })),
    value: '400',
    onChange: (v) => apply(lig, (weight = v)),
  });
  apply(true, '400');

  if (stage.preview) {
    stage.loop(async () => {
      for (const [l, w] of [[true, '400'], [false, '400'], [true, '800'], [false, '300']] as const) {
        lig = l;
        weight = w;
        t?.set(l);
        apply(l, w);
        await stage.wait(1600);
      }
    });
  }
});
