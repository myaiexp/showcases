// requireCheckbox draws checkboxes backed by two cell values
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
    sheet.getRange('A1:B1').setValues([['Done', 'Task']]);
    sheet.getRange('B2:B6').setValues([['Wash'], ['Dry'], ['Fold'], ['Iron'], ['Put away']]);
    sheet.setColumnWidths(0, 1, 60);
    sheet.setColumnWidths(1, 1, 120);
    await stage.rendered(univerAPI);

    sheet.getRange('A2:A6').setDataValidation(univerAPI.newDataValidation().requireCheckbox().build());
    sheet.getRange('A2:A6').setValues([[true], [true], [false], [false], [false]]);
    stage.say('requireCheckbox(): the cell value is true or false');

    let done = 2;
    stage.every(1200, () => {
      done = (done + 1) % 6;
      sheet.getRange('A2:A6').setValues([0, 1, 2, 3, 4].map((r) => [r < done]));
    });
    if (!stage.preview) stage.info('Click a checkbox to flip it; its cell value switches between true and false.');
  },
);
