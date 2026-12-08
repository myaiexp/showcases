// A dropdown whose options live in cells of the sheet (requireValueInRange)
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
    sheet.getRange('A1:A6').setValues([['Colour'], ['Red'], ['Green'], ['Blue'], ['Amber'], ['Teal']]);
    sheet.getRange('C1:C4').setValues([['Allowed'], ['Red'], ['Green'], ['Blue']]);
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    const rule = univerAPI.newDataValidation().requireValueInRange(sheet.getRange('C2:C4')).build();
    sheet.getRange('A2:A6').setDataValidation(rule);
    stage.say('A2:A6 may only hold what C2:C4 lists');

    const swap = ['Blue', 'Amber', 'Teal'];
    stage.every(1800, (i) => {
      sheet.getRange('C4').setValue(swap[i % 3]!);
      stage.say(`C4 is now ${swap[i % 3]}: the matching cell in A turns valid`);
    });
    if (!stage.preview) stage.button('Rename C4', { onClick: () => sheet.getRange('C4').setValue('Amber') });
  },
);
