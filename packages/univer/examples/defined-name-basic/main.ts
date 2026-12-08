// Defined names: insertDefinedName("TaxRate", ...) lets formulas say =TaxRate instead of an address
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

  const workbook = univerAPI.createWorkbook({ name: 'Names' });
  const sheet = workbook.getActiveSheet().setName('Sheet1');
  sheet.setColumnWidths(0, 3, 110);
  sheet.getRange('A1:B1').setValues([['Tax rate', 0.2]]);
  sheet.getRange('A3:B3').setValues([['Net', 100]]);
  sheet.getRange('A4:B4').setValues([['Gross', '=B3*(1+TaxRate)']]);
  sheet.getRange('A5:B5').setValues([['TaxRate is', '=TaxRate']]);
  workbook.insertDefinedName('TaxRate', 'Sheet1!$B$1');
  stage.say("insertDefinedName('TaxRate', 'Sheet1!$B$1'): B4 is =B3*(1+TaxRate)");
  const rate = workbook.getDefinedName('TaxRate');
  stage.every(1400, (i) => {
    sheet.getRange('B1').setValue([0.2, 0.1, 0.25][i % 3]!);
    stage.info('getDefinedName("TaxRate").getFormulaOrRefString() = ' + rate?.getFormulaOrRefString() + '\nB4 = ' + sheet.getRange('B4').getValue());
  });
});
