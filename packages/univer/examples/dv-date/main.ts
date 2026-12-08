// requireDateBetween and requireDateAfter checked against date cells
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsDataValidationPreset } from '@univerjs/preset-sheets-data-validation';
import SheetsDvEnUS from '@univerjs/preset-sheets-data-validation/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsDvEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsDataValidationPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Validation' }).getActiveSheet();
    sheet.getRange('A1:B1').setValues([['Booking', 'After 1 Jan']]);
    sheet.setColumnWidths(0, 2, 110);
    await stage.rendered(univerAPI);

    // A date cell holds the number of days since 1899-12-30.
    const serial = (y: number, m: number, d: number): number => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000);
    const opts = { showErrorMessage: true, error: 'Date outside the allowed window' };
    sheet.getRange('A2:B6').setNumberFormat('yyyy-mm-dd');
    sheet
      .getRange('A2:A6')
      .setDataValidation(univerAPI.newDataValidation().requireDateBetween(new Date(2027, 0, 10), new Date(2027, 0, 20)).setOptions(opts).build());
    sheet.getRange('B2:B6').setDataValidation(univerAPI.newDataValidation().requireDateAfter(new Date(2027, 0, 1)).setOptions(opts).build());
    stage.say('A: 10-20 Jan 2027, B: after 1 Jan 2027');

    stage.every(1400, (i) => {
      const rows = [0, 1, 2, 3, 4].map((k) => {
        const day = 3 + ((i * 3 + k * 5) % 24);
        return [serial(2027, 1, day), serial(2026, 12, 20 + ((i + k * 3) % 20))];
      });
      sheet.getRange('A2:B6').setValues(rows);
    });
  },
);
