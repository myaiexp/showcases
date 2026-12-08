// Show and hide a table's header filter buttons with setTableFilterButtons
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
    sheet.getRange('B2:D7').setValues([
      ['Item', 'Qty', 'Price'],
      ['Pens', 12, 1.5],
      ['Ink', 3, 8],
      ['Paper', 5, 4.2],
      ['Clips', 40, 0.1],
      ['Tape', 6, 2.3],
    ]);
    sheet.setColumnWidths(1, 3, 80);
    await stage.rendered(univerAPI);

    await sheet.addTable('Orders', sheet.getRange('B2:D7').getRange(), 't1', { tableStyleId: 'table-default-1' });
    const show = (on: boolean): void => {
      sheet.setTableFilterButtons('t1', { showAutoFilter: on });
      stage.say(`setTableFilterButtons({ showAutoFilter: ${on} })`);
    };
    if (stage.preview) stage.every(1700, (i) => show(i % 2 === 1));
    else stage.toggle('Show filter buttons', { checked: true, onChange: show });
  },
);
