// Reading a range: getValues, getRawValues, getDisplayValues, getFormulas and getCellDataGrid return different views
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

  const workbook = univerAPI.createWorkbook({ name: 'Read' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 100);
  sheet.getRange('A1:C2').setValues([[1234.5, 0.25, '=A1*2'], [3, 0.5, '=SUM(A1:A2)']]);
  sheet.getRange('A1:A2').setNumberFormat('#,##0.00');
  sheet.getRange('B1:B2').setNumberFormat('0%');
  const range = sheet.getRange('A1:C2');
  function show(): void {
    stage.info(
      'getValues()        ' + JSON.stringify(range.getValues()) +
      '\ngetRawValues()     ' + JSON.stringify(range.getRawValues()) +
      '\ngetDisplayValues() ' + JSON.stringify(range.getDisplayValues()) +
      '\ngetFormulas()      ' + JSON.stringify(range.getFormulas()),
    );
    stage.say('display "' + range.getDisplayValue() + '" is value ' + range.getValue());
  }
  await stage.rendered(univerAPI);
  show();
  stage.every(1200, (i) => { sheet.getRange('A1').setValue(1000 + i * 111.11); show(); });
});
