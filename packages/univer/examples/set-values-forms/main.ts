// Setting values: setValue fills a range, setValues takes a matrix, an object or cell objects, setValueForCell the top-left cell
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(import.meta.url, async (stage) => {
  const { univerAPI } = stage.own(
    createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
      darkMode: true,
      presets: [
        UniverSheetsCorePreset({
          container: stage.pane(),
          header: !stage.preview,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Values' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 80);
  const steps: [string, () => void][] = [
    ["A1:B2.setValue('Hi')", () => sheet.getRange('A1:B2').setValue('Hi')],
    ['D1:E2.setValues([[1, 2], [3, 4]])', () => sheet.getRange('D1:E2').setValues([[1, 2], [3, 4]])],
    ['A4:B5.setValues({ 0: { 0: .. } })', () => sheet.getRange('A4:B5').setValues({ 0: { 0: 'obj', 1: 'keys' }, 1: { 0: 'by', 1: 'row' } })],
    ['D4:E5 with { v, s } cell objects', () => sheet.getRange('D4:E5').setValues([[{ v: 'bold', s: { bl: 1 } }, { v: 'red', s: { cl: { rgb: '#cc0000' } } }], [{ v: 1 }, { v: 2 }]])],
    ["A7:B8.setValueForCell('top-left')", () => sheet.getRange('A7:B8').setValueForCell('top-left')],
    ["D7.setValue('=SUM(D1:E2)')", () => sheet.getRange('D7').setValue('=SUM(D1:E2)')],
  ];
  function run(i: number): void {
    const [text, fn] = steps[i % steps.length]!;
    if (i % steps.length === 0 && i > 0) sheet.getRange('A1:F10').clear();
    fn();
    stage.say(text);
  }
  let n = 0;
  run(n++);
  stage.every(1200, () => run(n++));
  stage.button('Next form', { onClick: () => run(n++) });
});
