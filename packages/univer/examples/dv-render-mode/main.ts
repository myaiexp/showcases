// List cells drawn as TEXT, ARROW and CUSTOM (chips) with setOptions({ renderMode })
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
    sheet.getRange('A1:C1').setValues([['TEXT', 'ARROW', 'CUSTOM']]);
    sheet.getRange('A2:C5').setValues([
      ['Todo', 'Todo', 'Todo'],
      ['Doing', 'Doing', 'Doing'],
      ['Done', 'Done', 'Done'],
      ['Todo', 'Doing', 'Done'],
    ]);
    sheet.setColumnWidths(0, 3, 96);
    await stage.rendered(univerAPI);

    const { DataValidationRenderMode: Mode } = univerAPI.Enum;
    const list = (renderMode: number) =>
      univerAPI.newDataValidation().requireValueInList(['Todo', 'Doing', 'Done']).setOptions({ renderMode }).build();
    sheet.getRange('A2:A5').setDataValidation(list(Mode.TEXT));
    sheet.getRange('B2:B5').setDataValidation(list(Mode.ARROW));
    sheet.getRange('C2:C5').setDataValidation(list(Mode.CUSTOM));
    stage.say('renderMode TEXT, ARROW, CUSTOM');

    const states = ['Todo', 'Doing', 'Done'];
    stage.every(1300, (i) => {
      const r = 2 + (i % 4);
      sheet.getRange(`A${r}:C${r}`).setValues([[states[i % 3]!, states[(i + 1) % 3]!, states[(i + 2) % 3]!]]);
    });
  },
);
