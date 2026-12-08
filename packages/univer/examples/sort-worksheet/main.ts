// worksheet.sort sorts the entire sheet by one column
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsSortPreset } from '@univerjs/preset-sheets-sort';
import SheetsSortEnUS from '@univerjs/preset-sheets-sort/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsSortEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsSortPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Sort' }).getActiveSheet();
    sheet.getRange('A1:B9').setValues([
      ['Plums', 21],
      ['Apples', 12],
      ['Kiwis', 11],
      ['Cherries', 4],
      ['Limes', 30],
      ['Figs', 9],
      ['Pears', 7],
      ['Grapes', 16],
      ['Dates', 25],
    ]);
    sheet.setColumnWidths(0, 2, 100);
    await stage.rendered(univerAPI);

    const sortBy = (col: number, asc: boolean): void => {
      sheet.sort(col, asc);
      stage.say(`worksheet.sort(${col}${asc ? '' : ', false'})`);
    };

    if (stage.preview) {
      const steps: [number, boolean][] = [[0, true], [1, true], [0, false], [1, false]];
      stage.every(1700, (i) => sortBy(...steps[i % steps.length]!));
    } else {
      stage.button('Column A, ascending', { onClick: () => sortBy(0, true) });
      stage.button('Column A, descending', { onClick: () => sortBy(0, false) });
      stage.button('Column B, ascending', { onClick: () => sortBy(1, true) });
      stage.button('Column B, descending', { onClick: () => sortBy(1, false) });
    }
  },
);
