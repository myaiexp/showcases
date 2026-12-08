// range.sort sorts a range by a column, ascending or descending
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
    sheet.getRange('A1:C1').setValues([['Fruit', 'Qty', 'Region']]);
    sheet.getRange('A2:C9').setValues([
      ['Plums', 21, 'North'],
      ['Apples', 12, 'North'],
      ['Kiwis', 11, 'South'],
      ['Cherries', 4, 'East'],
      ['Limes', 30, 'North'],
      ['Figs', 9, 'East'],
      ['Pears', 7, 'South'],
      ['Grapes', 16, 'South'],
    ]);
    sheet.setColumnWidths(0, 3, 84);
    await stage.rendered(univerAPI);

    // The sorted range leaves the header row out.
    const body = sheet.getRange('A2:C9');
    const sortBy = (column: number, ascending: boolean): void => {
      body.sort({ column, ascending });
      stage.say(`A2:C9 sorted by ${['Fruit', 'Qty', 'Region'][column]} ${ascending ? 'ascending' : 'descending'}`);
    };

    if (stage.preview) {
      const steps: [number, boolean][] = [[0, true], [1, false], [0, false], [1, true]];
      stage.every(1700, (i) => sortBy(...steps[i % steps.length]!));
    } else {
      const col = stage.select('Column', {
        options: [
          { value: 0, label: 'Fruit' },
          { value: 1, label: 'Qty' },
          { value: 2, label: 'Region' },
        ],
        onChange: () => {},
      });
      stage.button('Ascending', { onClick: () => sortBy(col?.input.selectedIndex ?? 0, true) });
      stage.button('Descending', { onClick: () => sortBy(col?.input.selectedIndex ?? 0, false) });
    }
  },
);
