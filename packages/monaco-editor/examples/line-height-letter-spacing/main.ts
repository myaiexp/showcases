// lineHeight and letterSpacing: spacing around the glyphs
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['function spacing() {', '  const rows = ["a", "b", "c"];', '  return rows.join(" ");', '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      lineHeight: stage.font * 1.6,
      letterSpacing: 0,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const s = { height: 1.6, spacing: 0 };
  const apply = (): void => {
    editor.updateOptions({ lineHeight: Math.round(stage.font * s.height), letterSpacing: s.spacing });
    stage.say(`lineHeight: ${Math.round(stage.font * s.height)}, letterSpacing: ${s.spacing}`);
  };
  stage.slider('lineHeight (× font)', { min: 1, max: 3, step: 0.1, value: 1.6, onInput: (v) => ((s.height = v), apply()) });
  stage.slider('letterSpacing', { min: -1, max: 6, step: 0.5, value: 0, onInput: (v) => ((s.spacing = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [h, sp] of [[1, 0], [2.2, 0], [1.4, 3], [1.6, 0]]) {
        s.height = h!;
        s.spacing = sp!;
        apply();
        await stage.wait(1600);
      }
    });
  }
});
