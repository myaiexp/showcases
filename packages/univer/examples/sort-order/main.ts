// Mixed numbers, text, booleans and blanks show the order range.sort uses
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
    const mixed = [['pear'], [7], [true], ['Apple'], [-2], [''], [3.5], [false], ['banana'], [10]];
    sheet.getRange('A1:A10').setValues(mixed);
    sheet.setColumnWidths(0, 1, 120);
    await stage.rendered(univerAPI);

    let sorts = 0;
    stage.own(
      univerAPI.addEvent(univerAPI.Event.SheetRangeSorted, () => {
        sorts++;
      }),
    );
    const range = sheet.getRange('A1:A10');
    const sortBy = (ascending: boolean): void => {
      range.sort({ column: 0, ascending });
      stage.say(ascending ? 'ascending: numbers, text, logical, blanks last' : 'descending: blanks still last');
      stage.info(`sorted ${sorts} time(s)\nvalues: ${JSON.stringify(range.getValues().map((r) => r[0]))}`);
    };

    if (stage.preview) {
      stage.every(2000, (i) => sortBy(i % 2 === 0));
      sortBy(true);
    } else {
      sortBy(true);
      stage.button('Ascending', { onClick: () => sortBy(true) });
      stage.button('Descending', { onClick: () => sortBy(false) });
      stage.button('Reset', { onClick: () => { range.setValues(mixed); stage.info('reset'); } });
    }
  },
);
