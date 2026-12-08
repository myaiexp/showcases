// A condition filter on a table column, set and reset
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsTablePreset } from '@univerjs/preset-sheets-table';
import SheetsTableEnUS from '@univerjs/preset-sheets-table/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsTableEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsTablePreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Tables' }).getActiveSheet();
    sheet.getRange('B2:D9').setValues([
      ['Item', 'Qty', 'Price'],
      ['Pens', 12, 1.5],
      ['Ink', 3, 8],
      ['Paper', 5, 4.2],
      ['Clips', 40, 0.1],
      ['Tape', 6, 2.3],
      ['Glue', 4, 3.1],
      ['Tacks', 25, 0.4],
    ]);
    sheet.setColumnWidths(1, 3, 70);
    await stage.rendered(univerAPI);

    await sheet.addTable('Orders', sheet.getRange('B2:D9').getRange(), 't1', { tableStyleId: 'table-default-3' });
    const { TableColumnFilterTypeEnum: Kind, TableConditionTypeEnum: Cond, TableNumberCompareTypeEnum: Cmp } = univerAPI.Enum;
    const above = async (min: number): Promise<void> => {
      await sheet.setTableFilter('t1', 1, { filterType: Kind.condition, filterInfo: { conditionType: Cond.Number, compareType: Cmp.GreaterThan, expectedValue: min } });
      stage.say(`Qty > ${min}`);
    };
    const reset = async (): Promise<void> => {
      await sheet.resetFilter('t1', 1);
      stage.say('resetFilter(tableId, 1)');
    };

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await above(10);
          await stage.wait(1700);
          await above(20);
          await stage.wait(1700);
          await reset();
          await stage.wait(1500);
        }
      });
    } else {
      await above(10);
      stage.slider('Qty greater than', { min: 0, max: 40, step: 1, value: 10, onInput: (v) => void above(v) });
      stage.button('Reset filter', { onClick: () => void reset() });
    }
  },
);
