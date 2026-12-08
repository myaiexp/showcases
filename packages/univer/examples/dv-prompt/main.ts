// A rule with an input prompt shown when the cell is selected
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
    sheet.getRange('A1:B1').setValues([['Field', 'Value']]);
    sheet.getRange('A2:A4').setValues([['Age'], ['Score'], ['Count']]);
    sheet.setColumnWidths(0, 2, 100);
    await stage.rendered(univerAPI);

    const rule = univerAPI
      .newDataValidation()
      .requireNumberBetween(18, 99, true)
      .setOptions({ showInputMessage: true, promptTitle: 'Age', prompt: 'Whole years, 18 to 99', showErrorMessage: true, error: 'Whole years, 18 to 99' })
      .build();
    sheet.getRange('B2').setDataValidation(rule);
    stage.say('select B2 to see the prompt');

    if (stage.preview) {
      stage.every(1500, (i) => sheet.getRange('B2').setValue(i % 2 ? 17 : 34));
    } else {
      sheet.getRange('B2').activate();
      stage.button('Select B2', { onClick: () => sheet.getRange('B2').activate() });
      stage.button('Select B3', { onClick: () => sheet.getRange('B3').activate() });
    }
  },
);
