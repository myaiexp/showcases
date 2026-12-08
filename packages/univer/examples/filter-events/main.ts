// A SheetBeforeRangeFilter listener vetoes one criteria change; SheetRangeFiltered reports the one that went through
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
    sheet.getRange('A1:C7').setValues([
      ['Fruit', 'Qty', 'Region'],
      ['Apples', 12, 'North'],
      ['Pears', 7, 'South'],
      ['Plums', 21, 'North'],
      ['Cherries', 4, 'East'],
      ['Grapes', 16, 'South'],
      ['Figs', 9, 'East'],
    ]);
    sheet.setColumnWidths(0, 3, 84);
    await stage.rendered(univerAPI);

    const filter = sheet.getRange('A1:C7').createFilter();
    if (!filter) throw new Error('the sheet already has a filter');

    // The guard: column C (2) may not be filtered.
    let blocked = 0;
    let allowed = 0;
    stage.own(
      univerAPI.addEvent(univerAPI.Event.SheetBeforeRangeFilter, (params) => {
        if (params.col === 2) {
          params.cancel = true;
          blocked++;
        }
      }),
    );
    stage.own(
      univerAPI.addEvent(univerAPI.Event.SheetRangeFiltered, () => {
        allowed++;
      }),
    );

    const tryBoth = (): void => {
      filter.removeFilterCriteria();
      // A cancelled change makes the command fail with an error, so each change is tried on its own.
      const attempt = (column: number, values: string[]): void => {
        try {
          filter.setColumnFilterCriteria(column, { colId: column, filters: { filters: values } });
        } catch {
          // vetoed by the SheetBeforeRangeFilter listener
        }
      };
      attempt(2, ['East']);
      attempt(0, ['Figs', 'Cherries', 'Apples']);
      stage.say('Region filter vetoed, Fruit filter applied');
      stage.info(`cancelled by SheetBeforeRangeFilter: ${blocked}\nSheetRangeFiltered fired: ${allowed}\nhidden rows: [${filter.getFilteredOutRows().join(', ')}]`);
    };

    if (stage.preview) {
      stage.every(2600, tryBoth);
      tryBoth();
    } else {
      tryBoth();
      stage.button('Try both filters again', { onClick: tryBoth });
    }
  },
);
