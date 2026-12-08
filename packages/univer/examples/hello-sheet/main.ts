// Hello, Sheets: the preset-mode setup from the docs, then a few values and a formula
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
          // Cards are 200px tall: no toolbar, formula bar or footer there.
          header: !stage.preview,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Hello' });
  const sheet = workbook.getActiveSheet();
  sheet.getRange('A1:C1').setValues([['Item', 'Qty', 'Price']]);
  sheet.getRange('A2:C4').setValues([
    ['Apples', 4, 0.5],
    ['Pears', 2, 0.8],
    ['Plums', 9, 0.25],
  ]);
  sheet.getRange('C5').setValue('=SUMPRODUCT(B2:B4,C2:C4)');
  sheet.getRange('A5').setValue('Total');
  stage.say('A workbook made with createWorkbook, filled with setValues; C5 is a formula');

  // Cards look alive: the quantities change, and the formula in C5 follows.
  let n = 0;
  stage.every(1400, () => {
    n++;
    sheet.getRange('B2:B4').setValues([[(n * 3) % 10], [(n * 5) % 7], [(n * 7) % 12]]);
  });
});
