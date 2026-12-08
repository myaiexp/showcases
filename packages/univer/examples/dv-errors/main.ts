// Read the invalid cells back with getAllDataValidationErrorAsync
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
    sheet.getRange('A1:B1').setValues([['Item', 'Percent']]);
    sheet.getRange('A2:B7').setValues([
      ['a', 40],
      ['b', 120],
      ['c', 75],
      ['d', -5],
      ['e', 100],
      ['f', 33],
    ]);
    sheet.setColumnWidths(0, 2, 90);
    await stage.rendered(univerAPI);

    sheet.getRange('B2:B7').setDataValidation(univerAPI.newDataValidation().requireNumberBetween(0, 100).build());
    const bad = [120, -5];
    const scan = async (): Promise<void> => {
      const errors = await sheet.getAllDataValidationErrorAsync();
      stage.say(`${errors.length} invalid cell(s)`);
      stage.info(errors.map((e) => `row ${e.row + 1}, column ${e.column + 1}: ${JSON.stringify(e.inputValue)}`).join('\n') || 'no errors');
    };

    stage.play(async () => {
      await scan();
      let i = 0;
      while (!stage.disposed) {
        await stage.wait(2000);
        // Fix one of the bad cells, then break it again.
        sheet.getRange('B3').setValue(i % 2 ? bad[0]! : 80);
        await stage.wait(150);
        await scan();
        i++;
      }
    });
  },
);
