// lineNumbers as a function: custom text for every gutter number
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 30 }, (_, i) => `step ${i + 1}: do something`).join('\n');

const ROMAN: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = (n: number): string => {
  let out = '';
  for (const [v, s] of ROMAN) while (n >= v) {
    out += s;
    n -= v;
  }
  return out;
};

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'plaintext',
      // A function receives the line number and returns the string to draw
      lineNumbers: (n: number) => roman(n),
      lineNumbersMinChars: 6,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  stage.say('lineNumbers: (n) => roman(n)');

  const styles: Record<string, (n: number) => string> = {
    roman,
    hex: (n) => '0x' + n.toString(16).padStart(2, '0'),
    binary: (n) => n.toString(2),
    'every 5th': (n) => (n % 5 === 0 ? String(n) : '·'),
  };
  const names = Object.keys(styles);
  // Changing the function through updateOptions redraws the gutter
  const apply = (name: string): void => {
    editor.updateOptions({ lineNumbers: styles[name]! });
    stage.say(`lineNumbers: (n) => ${name}(n)`);
  };
  stage.select('format', { options: names.map((n) => ({ value: n, label: n })), value: 'roman', onChange: apply });

  if (stage.preview) {
    stage.loop(async () => {
      for (const name of names) {
        apply(name);
        await stage.wait(1600);
      }
    });
  }
});
