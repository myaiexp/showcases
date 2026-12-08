// padding: space above the first line and below the last
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const first = 1;', 'const second = 2;', 'const third = 3;'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 260 }), {
      value: CODE,
      language: 'javascript',
      padding: { top: 24, bottom: 24 },
      scrollBeyondLastLine: false,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const p = { top: 24, bottom: 24 };
  const apply = (): void => {
    editor.updateOptions({ padding: { ...p } });
    stage.say(`padding: { top: ${p.top}, bottom: ${p.bottom} }`);
  };
  stage.slider('top', { min: 0, max: 80, step: 1, value: 24, onInput: (v) => ((p.top = v), apply()) });
  stage.slider('bottom', { min: 0, max: 80, step: 1, value: 24, onInput: (v) => ((p.bottom = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [top, bottom] of [[0, 0], [30, 8], [8, 30], [24, 24]]) {
        p.top = top!;
        p.bottom = bottom!;
        apply();
        await stage.wait(1500);
      }
    });
  }
});
