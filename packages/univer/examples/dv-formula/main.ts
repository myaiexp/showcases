// A custom formula rule (unique values) with requireFormulaSatisfied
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
    sheet.getRange('A1').setValue('Unique codes');
    sheet.setColumnWidths(0, 1, 140);
    await stage.rendered(univerAPI);

    const range = sheet.getRange('A2:A7');
    // The formula is written for the top-left cell and shifts for the others.
    const rule = univerAPI
      .newDataValidation()
      .requireFormulaSatisfied('=COUNTIF($A$2:$A$7,A2)=1')
      .setOptions({ showErrorMessage: true, error: 'Codes must be unique' })
      .build();
    range.setDataValidation(rule);
    range.setValues([['AX-1'], ['BQ-2'], ['CZ-3'], ['DR-4'], ['EV-5'], ['FM-6']]);
    stage.say('=COUNTIF($A$2:$A$7,A2)=1');

    const dup = ['AX-1', 'CZ-3', 'EV-5'];
    stage.every(1600, (i) => {
      sheet.getRange('A5').setValue(i % 2 === 0 ? dup[(i / 2) % 3]! : 'DR-4');
    });
    if (!stage.preview) stage.info(`rule criteria type: ${range.getDataValidation()?.getCriteriaType()}`);
  },
);
