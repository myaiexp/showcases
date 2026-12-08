// rulers: vertical guides at columns, with colours
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = [
  'The 40th, 60th and 80th columns are marked by the rulers option.',
  '1234567890123456789012345678901234567890123456789012345678901234567890123456789012345',
  'export function pad(value: string, width: number): string {',
  '  return value.length >= width ? value : value + " ".repeat(width - value.length);',
  '}',
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'typescript',
      // A number is a plain ruler, an object adds a colour
      rulers: [40, { column: 60, color: '#e5c07b' }, { column: 80, color: '#e06c75' }],
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  stage.say('rulers: [40, { column: 60, color }, …]');

  const sets: [string, (number | { column: number; color: string })[]][] = [
    ['[40, { 60, gold }, { 80, red }]', [40, { column: 60, color: '#e5c07b' }, { column: 80, color: '#e06c75' }]],
    ['[72]', [72]],
    ['[{ 20, green }, { 50, blue }]', [{ column: 20, color: '#98c379' }, { column: 50, color: '#61afef' }]],
    ['[]', []],
  ];
  const apply = (i: number): void => {
    editor.updateOptions({ rulers: sets[i]![1] });
    stage.say(`rulers: ${sets[i]![0]}`);
  };
  stage.select<number>('rulers', { options: sets.map(([label], i) => ({ value: i, label })), value: 0, onChange: apply });

  if (stage.preview) {
    stage.loop(async () => {
      for (let i = 0; i < sets.length; i++) {
        apply(i);
        await stage.wait(1700);
      }
    });
  }
});
