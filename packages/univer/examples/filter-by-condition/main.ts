// Filter a number column by a condition (greaterThan, lessThan) rather than a value list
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
    sheet.getRange('A1:B11').setValues([
      ['Fruit', 'Qty'],
      ['Apples', 12],
      ['Pears', 7],
      ['Plums', 21],
      ['Cherries', 4],
      ['Grapes', 16],
      ['Figs', 9],
      ['Limes', 30],
      ['Kiwis', 11],
      ['Dates', 25],
      ['Melons', 2],
    ]);
    sheet.setColumnWidths(0, 2, 90);
    await stage.rendered(univerAPI);

    const filter = sheet.getRange('A1:B11').createFilter();
    if (!filter) throw new Error('the sheet already has a filter');

    // 'greaterThan' and 'lessThan' are the string values of the CustomFilterOperator enum, which 1.6.3's typings do not declare.
    const above = (min: number): void => {
      filter.setColumnFilterCriteria(1, { colId: 1, customFilters: { customFilters: [{ val: min, operator: 'greaterThan' }] } });
      stage.say(`Qty > ${min}`);
      stage.info(`${JSON.stringify(filter.getColumnFilterCriteria(1))}\nhidden rows: [${filter.getFilteredOutRows().join(', ')}]`);
    };
    const between = (lo: number, hi: number): void => {
      filter.setColumnFilterCriteria(1, {
        colId: 1,
        customFilters: {
          and: 1,
          customFilters: [
            { val: lo, operator: 'greaterThan' },
            { val: hi, operator: 'lessThan' },
          ],
        },
      });
      stage.say(`${lo} < Qty < ${hi}  (two conditions joined with and)`);
      stage.info(`${JSON.stringify(filter.getColumnFilterCriteria(1))}\nhidden rows: [${filter.getFilteredOutRows().join(', ')}]`);
    };

    if (stage.preview) {
      const steps = [() => above(10), () => above(20), () => between(5, 15), () => above(3)];
      stage.every(1800, (i) => steps[i % steps.length]!());
      above(10);
    } else {
      above(10);
      stage.slider('Qty greater than', { min: 0, max: 30, step: 1, value: 10, onInput: above });
      stage.button('Between 5 and 15', { onClick: () => between(5, 15) });
    }
  },
);
