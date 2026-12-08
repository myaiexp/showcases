// The same number rule with the STOP, WARNING and INFO error styles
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
    sheet.getRange('A1:C1').setValues([['STOP', 'WARNING', 'INFO']]);
    sheet.getRange('A2:C5').setValues([
      [5, 5, 5],
      [8, 8, 8],
      [3, 3, 3],
      [6, 6, 6],
    ]);
    sheet.setColumnWidths(0, 3, 84);
    await stage.rendered(univerAPI);

    const { DataValidationErrorStyle: Style } = univerAPI.Enum;
    const styled = (errorStyle: number) =>
      univerAPI
        .newDataValidation()
        .requireNumberBetween(1, 10)
        .setOptions({ showErrorMessage: true, error: 'Please enter a number between 1 and 10', errorStyle })
        .build();
    sheet.getRange('A2:A5').setDataValidation(styled(Style.STOP));
    sheet.getRange('B2:B5').setDataValidation(styled(Style.WARNING));
    sheet.getRange('C2:C5').setDataValidation(styled(Style.INFO));
    stage.say('type 99 into each column in the full view');

    if (stage.preview) {
      stage.every(1500, (i) => sheet.getRange('A2:C2').setValues([[i % 2 ? 99 : 5, i % 2 ? 99 : 5, i % 2 ? 99 : 5]]));
    } else {
      stage.info('STOP refuses the value. WARNING and INFO ask first (WARNING) or just tell you (INFO), then keep it.');
      stage.button('Write 99 with the API', { onClick: () => sheet.getRange('A2:C2').setValues([[99, 99, 99]]) });
    }
  },
);
