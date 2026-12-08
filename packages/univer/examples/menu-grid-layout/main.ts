// Menu order: updateMenuConfig moves ribbon groups with order and places items with gridLayout in the grid ribbon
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
          header: true,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
          ribbonType: 'grid',
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'UI' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 90);
  sheet.getRange('A1:D4').setValues([['Item', 'Qty', 'Price', 'Total'], ['Apples', 4, 0.5, '=B2*C2'], ['Pears', 2, 0.8, '=B3*C3'], ['Plums', 9, 0.25, '=B4*C4']]);
  sheet.getRange('A1:D1').setFontWeight('bold');
  await stage.rendered(univerAPI);
  const layouts = [
    { 'sheet.command.set-range-bold': { gridLayout: { row: 1, column: 1 } }, 'sheet.command.set-range-italic': { gridLayout: { row: 1, column: 2 } } },
    { 'sheet.command.set-range-bold': { gridLayout: { row: 2, column: 2 } }, 'sheet.command.set-range-italic': { gridLayout: { row: 2, column: 1 } } },
  ];
  stage.every(2200, (i) => {
    univerAPI.updateMenuConfig({ 'ribbon.insert': { order: i % 2 ? -1 : 5 }, ...layouts[i % 2]! });
    stage.say('updateMenuConfig: ribbon.insert order ' + (i % 2 ? -1 : 5) + ', Bold/Italic swap slots');
  });
});
