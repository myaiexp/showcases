// Clear one column's filter criteria, or all of them, without removing the filter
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

    const filter = sheet.getRange('A1:C9').createFilter();
    if (!filter) throw new Error('the sheet already has a filter');

    const apply = (): void => {
      filter.setColumnFilterCriteria(2, { colId: 2, filters: { filters: ['North', 'South'] } });
      filter.setColumnFilterCriteria(0, { colId: 0, filters: { filters: ['Apples', 'Pears', 'Plums', 'Limes'] } });
      stage.say('criteria on columns A and C');
    };
    const clearC = (): void => {
      filter.removeColumnFilterCriteria(2);
      stage.say('removeColumnFilterCriteria(2): column C is free again');
    };
    const clearAll = (): void => {
      filter.removeFilterCriteria();
      stage.say('removeFilterCriteria(): every column cleared, the filter stays');
    };
    const rows = (): void => stage.info(`hidden rows: [${filter.getFilteredOutRows().join(', ')}]`);

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          apply();
          await stage.wait(1700);
          clearC();
          await stage.wait(1700);
          clearAll();
          await stage.wait(1500);
        }
      });
    } else {
      apply();
      rows();
      stage.button('Set both criteria', { onClick: () => { apply(); rows(); } });
      stage.button('Clear column C', { onClick: () => { clearC(); rows(); } });
      stage.button('Clear all', { onClick: () => { clearAll(); rows(); } });
    }
  },
);
