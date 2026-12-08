// Date formats: a serial number shown with yyyy-MM-DD, long dates and time patterns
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

  const workbook = univerAPI.createWorkbook({ name: 'Dates' });
  // Month and day names follow the numfmt locale, which is not English by default.
  workbook.setNumfmtLocal('en');
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 1, 110).setColumnWidths(1, 1, 140);
  const patterns = ['yyyy-MM-DD', 'DD/MM/yyyy', 'MMM D, yyyy', 'dddd', 'hh:mm:ss', 'yyyy-MM-DD hh:mm', '0.0000'];
  let serial = 45658.25;
  patterns.forEach((p, i) => {
    sheet.getRange(i, 0).setValue(p).setFontFamily('Courier New');
    sheet.getRange(i, 1).setValue(serial).setNumberFormat(p);
  });
  stage.say('Serial ' + serial + ' under seven patterns');
  stage.every(700, () => {
    serial += 0.37;
    sheet.getRange(0, 1, patterns.length, 1).setValue(serial);
    stage.say('Serial ' + serial.toFixed(2));
  });
});
