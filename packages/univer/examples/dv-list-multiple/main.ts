// requireValueInList with multiple: true allows several values per cell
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
    sheet.getRange('A1:B1').setValues([['Person', 'Skills']]);
    sheet.getRange('A2:A5').setValues([['Ann'], ['Bo'], ['Cy'], ['Di']]);
    sheet.setColumnWidths(0, 1, 80);
    sheet.setColumnWidths(1, 1, 190);
    await stage.rendered(univerAPI);

    const skills = ['Design', 'Code', 'Test', 'Ops'];
    const rule = univerAPI.newDataValidation().requireValueInList(skills, true).build();
    const range = sheet.getRange('B2:B5');
    range.setDataValidation(rule);
    stage.say('requireValueInList(skills, true): comma-separated picks');

    stage.every(1500, (i) => {
      const picks = skills.filter((_, k) => (i + k * 2) % 3 !== 0);
      sheet.getRange(`B${2 + (i % 4)}`).setValue(picks.join(','));
    });
    if (!stage.preview) stage.info('Open the dropdown of a Skills cell and tick more than one value.');
  },
);
