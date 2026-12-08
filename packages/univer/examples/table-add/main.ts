// addTable on a range, with the default table styles table-default-0 to 5 in turn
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
      ['Pens', 12, 1.5, 18],
      ['Ink', 3, 8, 24],
      ['Paper', 5, 4.2, 21],
      ['Clips', 40, 0.1, 4],
      ['Tape', 6, 2.3, 13.8],
      ['Glue', 4, 3.1, 12.4],
    ]);
    sheet.setColumnWidths(1, 4, 62);
    await stage.rendered(univerAPI);

    const range = sheet.getRange('B2:E8').getRange();
    let made = false;
    const make = async (style: number): Promise<void> => {
      // removeTable on a missing table logs an error, so only remove one that exists.
      if (made) await sheet.removeTable('t1');
      made = true;
      await sheet.addTable('Orders', range, 't1', { tableStyleId: `table-default-${style}` });
      stage.say(`tableStyleId: 'table-default-${style}'`);
      stage.info(`getTableInfo meta: ${JSON.stringify(univerAPI.getActiveWorkbook()?.getTableInfo('t1')?.meta ?? null)}`);
    };
    await make(0);
    if (stage.preview) stage.every(1700, (i) => void make((i + 1) % 6));
    else {
      stage.select('Style', {
        options: [0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: `table-default-${n}` })),
        onChange: (n) => void make(n),
      });
    }
  },
);
