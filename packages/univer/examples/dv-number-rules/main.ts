// Four number rules side by side, each column fed values that are sometimes invalid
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
    sheet.getRange('A1:D1').setValues([['1..10', 'not 1..10', '> 5 whole', '= 7']]);
    sheet.setColumnWidths(0, 4, 74);
    await stage.rendered(univerAPI);

    const v = () => univerAPI.newDataValidation();
    const opts = { showErrorMessage: true, error: 'Value not allowed' };
    sheet.getRange('A2:A6').setDataValidation(v().requireNumberBetween(1, 10).setOptions(opts).build());
    sheet.getRange('B2:B6').setDataValidation(v().requireNumberNotBetween(1, 10).setOptions(opts).build());
    sheet.getRange('C2:C6').setDataValidation(v().requireNumberGreaterThan(5, true).setOptions(opts).build());
    sheet.getRange('D2:D6').setDataValidation(v().requireNumberEqualTo(7).setOptions(opts).build());
    stage.say('invalid cells carry a marker');

    const fill = [
      [3, 15, 9, 7],
      [12, 5, 6.5, 8],
      [7, 10, 4, 7],
      [0, 20, 8, 7],
      [10, 0, 12, 6],
    ];
    sheet.getRange('A2:D6').setValues(fill);
    stage.every(1400, (i) => {
      sheet.getRange('A2:D6').setValues(fill.map((r, k) => r.map((x) => x + ((i + k) % 3) - 1)));
    });
  },
);
