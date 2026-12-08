// A dropdown list rule from requireValueInList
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
    sheet.getRange('A1:B1').setValues([['Task', 'Status']]);
    sheet.getRange('A2:B6').setValues([
      ['Write docs', 'Todo'],
      ['Fix bug', 'Doing'],
      ['Ship', 'Done'],
      ['Review', 'Todo'],
      ['Deploy', 'Doing'],
    ]);
    sheet.setColumnWidths(0, 2, 110);
    await stage.rendered(univerAPI);

    const rule = univerAPI.newDataValidation().requireValueInList(['Todo', 'Doing', 'Done']).setAllowBlank(true).build();
    sheet.getRange('B2:B6').setDataValidation(rule);
    stage.say('B2:B6: requireValueInList([Todo, Doing, Done])');

    const states = ['Todo', 'Doing', 'Done'];
    stage.every(1200, (i) => {
      sheet.getRange(`B${2 + (i % 5)}`).setValue(states[(i + Math.floor(i / 5) + 1) % 3]!);
    });
    if (!stage.preview) stage.info('Select a Status cell and click its arrow: the dropdown lists the three values.');
  },
);
