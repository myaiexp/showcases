// stickyScroll: enclosing class and function headers stay at the top
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const method = (n: number): string =>
  [`  method${n}(input) {`, `    if (input > ${n}) {`, ...Array.from({ length: 6 }, (_, i) => `      this.total += input * ${i + n};`), '    }', '    return this.total;', '  }'].join('\n');
const CODE = ['class Accumulator {', '  total = 0;', ...[1, 2, 3, 4].map(method), '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      stickyScroll: { enabled: true, maxLineCount: 3, scrollWithEditor: true },
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const s = { enabled: true, max: 3 };
  const apply = (): void => {
    editor.updateOptions({ stickyScroll: { enabled: s.enabled, maxLineCount: s.max } });
    stage.say(`stickyScroll: { enabled: ${s.enabled}, maxLineCount: ${s.max} }`);
  };
  const on = stage.toggle('stickyScroll.enabled', { checked: true, onChange: (v) => ((s.enabled = v), apply()) });
  stage.slider('maxLineCount', { min: 1, max: 5, step: 1, value: 3, onInput: (v) => ((s.max = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      s.enabled = true;
      on?.set(true);
      apply();
      // Scrolling into the middle of a method pins "class" and "method" headers
      for (const top of [60, 160, 280, 0]) {
        editor.setScrollTop(top);
        await stage.wait(1000);
      }
      s.enabled = false;
      apply();
      editor.setScrollTop(160);
      await stage.wait(1400);
      editor.setScrollTop(0);
    });
  }
});
