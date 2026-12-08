// Number formats: setNumberFormats applies currency, percent, thousands and custom patterns to the same numbers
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

  const workbook = univerAPI.createWorkbook({ name: 'Formats' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 1, 120).setColumnWidths(1, 2, 90);
  const patterns = ['General', '#,##0.00', '0.00%', '"$"#,##0.00', '0.00E+00', '[Green]#,##0;[Red]-#,##0', '# ?/?'];
  const values = [1234.5678, -0.4567, 1500000];
  patterns.forEach((p, i) => {
    sheet.getRange(i, 0).setValue(p);
    sheet.getRange(i, 1, 1, 2).setValues([[values[0]!, values[1]!]]).setNumberFormat(p);
  });
  sheet.getRange('A1:A7').setFontFamily('Courier New');
  stage.say('One value, ' + patterns.length + ' patterns: display changes, the stored number does not');
  stage.every(1200, (i) => sheet.getRange(0, 1, patterns.length, 1).setValue(i % 2 ? values[2]! : values[0]!));
  stage.button('Read display', { onClick: () => stage.info(JSON.stringify(sheet.getRange(0, 1, patterns.length, 1).getDisplayValues())) });
});
