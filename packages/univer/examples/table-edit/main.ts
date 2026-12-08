// setTableRange and setTableName on an existing table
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

    const workbook = univerAPI.createWorkbook({ name: 'Tables' });
    const sheet = workbook.getActiveSheet();
    sheet.getRange('B2:D12').setValues([
      ['Item', 'Qty', 'Price'],
      ...Array.from({ length: 10 }, (_, i) => [`Item ${i + 1}`, i * 3 + 2, (i % 4) + 1.5]),
    ]);
    sheet.setColumnWidths(1, 3, 70);
    await stage.rendered(univerAPI);

    await sheet.addTable('Orders', sheet.getRange('B2:D6').getRange(), 't1', { tableStyleId: 'table-default-4' });
    const report = (): void => {
      const t = workbook.getTableInfo('t1');
      stage.info(`name: ${t?.name}\nrange: ${JSON.stringify(t?.range)}\nB4 is in: ${sheet.getTableByCell(3, 1)?.name ?? 'no table'}`);
    };
    const resize = async (bottom: string, name: string): Promise<void> => {
      await sheet.setTableRange('t1', sheet.getRange(`B2:D${bottom}`).getRange());
      await sheet.setTableName('t1', name);
      stage.say(`setTableRange(B2:D${bottom}), setTableName('${name}')`);
      report();
    };
    report();
    if (stage.preview) {
      stage.every(1900, (i) => void (i % 2 ? resize('6', 'Orders') : resize('10', 'OrdersLong')));
    } else {
      stage.button('Grow to 10 rows', { onClick: () => void resize('12', 'OrdersLong') });
      stage.button('Shrink to 4 rows', { onClick: () => void resize('6', 'Orders') });
    }
  },
);
