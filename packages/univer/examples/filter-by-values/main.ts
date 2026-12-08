// Filter a column by a list of values and read back the criteria and the hidden rows
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsFilterPreset } from '@univerjs/preset-sheets-filter';
import SheetsFilterEnUS from '@univerjs/preset-sheets-filter/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsFilterEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsFilterPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Filter' }).getActiveSheet();
    sheet.getRange('A1:C9').setValues([
      ['Fruit', 'Qty', 'Region'],
      ['Apples', 12, 'North'],
      ['Pears', 7, 'South'],
      ['Plums', 21, 'North'],
      ['Cherries', 4, 'East'],
      ['Grapes', 16, 'South'],
      ['Figs', 9, 'East'],
      ['Limes', 30, 'North'],
      ['Kiwis', 11, 'South'],
    ]);
    sheet.setColumnWidths(0, 3, 84);
    await stage.rendered(univerAPI);

    const range = sheet.getRange('A1:C9');
    const filter = range.createFilter();
    if (!filter) throw new Error('the sheet already has a filter');
    const column = sheet.getRange('C:C').getColumn();

    const show = (regions: string[]): void => {
      // colId counts from the first column of the filter range.
      filter.setColumnFilterCriteria(column, { colId: column, filters: { filters: regions } });
      stage.say(`filters: ${JSON.stringify(regions)} on column C`);
      stage.info(
        `getColumnFilterCriteria(${column}) = ${JSON.stringify(filter.getColumnFilterCriteria(column))}\ngetFilteredOutRows() = [${filter.getFilteredOutRows().join(', ')}]`,
      );
    };

    if (stage.preview) {
      const sets = [['North'], ['South', 'East'], ['East'], ['North', 'South']];
      stage.every(1700, (i) => show(sets[i % sets.length]!));
      show(sets[0]!);
    } else {
      show(['North']);
      for (const r of ['North', 'South', 'East']) {
        stage.button(`Only ${r}`, { onClick: () => show([r]) });
      }
      stage.button('North + East', { onClick: () => show(['North', 'East']) });
    }
  },
);
