// A Total column filled by one formula through setTableColumnFormula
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
    sheet.getRange('B2:E8').setValues([
      ['Item', 'Qty', 'Price', 'Total'],
      ['Pens', 12, 1.5, ''],
      ['Ink', 3, 8, ''],
      ['Paper', 5, 4.2, ''],
      ['Clips', 40, 0.1, ''],
      ['Tape', 6, 2.3, ''],
      ['Glue', 4, 3.1, ''],
    ]);
    sheet.setColumnWidths(1, 4, 66);
    await stage.rendered(univerAPI);

    await sheet.addTable('Orders', sheet.getRange('B2:E8').getRange(), 't1', { tableStyleId: 'table-default-2' });
    const [info] = sheet.getSubTableInfos();
    const total = info?.columns?.[3];
    if (total) {
      // The formula is written for the first data row (row 3) and fills the column.
      const ok = sheet.setTableColumnFormula('t1', total.id, '=C3*D3');
      stage.say(`setTableColumnFormula('t1', '${total.id}', '=C3*D3') -> ${ok}`);
    }
    if (stage.preview) stage.every(1300, (i) => sheet.getRange(`C${3 + (i % 6)}`).setValue(((i * 7) % 20) + 1));
    else stage.button('Bump quantities', { onClick: () => sheet.getRange('C3:C8').setValues([[5], [10], [15], [20], [25], [30]]) });
  },
);
