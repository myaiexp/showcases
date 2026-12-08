// renderControlCharacters and renderFinalNewline
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = 'bell\u0007 escape\u001b[0m null\u0000 backspace\u0008 end\nsecond line\n';

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 200 }), {
      value: CODE,
      language: 'plaintext',
      renderControlCharacters: true,
      renderFinalNewline: 'on',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  type Final = 'on' | 'off' | 'dimmed';
  const s = { ctrl: true, final: 'on' as Final };
  const apply = (): void => {
    editor.updateOptions({ renderControlCharacters: s.ctrl, renderFinalNewline: s.final });
    stage.say(`renderControlCharacters: ${s.ctrl}, renderFinalNewline: '${s.final}'`);
  };
  const t = stage.toggle('renderControlCharacters', { checked: true, onChange: (v) => ((s.ctrl = v), apply()) });
  stage.select<Final>('renderFinalNewline', { options: (['on', 'dimmed', 'off'] as Final[]).map((v) => ({ value: v, label: v })), value: 'on', onChange: (v) => ((s.final = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [c, f] of [[true, 'on'], [false, 'on'], [true, 'dimmed'], [true, 'off']] as const) {
        s.ctrl = c;
        s.final = f;
        t?.set(c);
        apply();
        await stage.wait(1500);
      }
    });
  }
});
