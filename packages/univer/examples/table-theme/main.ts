// addTableTheme: header and first-row colours chosen in code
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
    sheet.getRange('B2:D8').setValues([
      ['City', 'Pop', 'Area'],
      ['Oslo', 700, 454],
      ['Turku', 195, 245],
      ['Riga', 605, 304],
      ['Tartu', 93, 39],
      ['Bergen', 285, 465],
      ['Aarhus', 285, 91],
    ]);
    sheet.setColumnWidths(1, 3, 70);
    await stage.rendered(univerAPI);

    await sheet.addTable('Cities', sheet.getRange('B2:D8').getRange(), 't1', { tableStyleId: 'table-default-0' });
    // Light-mode colours: dark mode inverts their lightness.
    const themes = [
      { header: '#145f82', band: '#c0e4f5' },
      { header: '#9a3412', band: '#fed7aa' },
      { header: '#166534', band: '#bbf7d0' },
      { header: '#6d28d9', band: '#ddd6fe' },
    ];
    let n = 0;
    const apply = async (i: number): Promise<void> => {
      const t = themes[i % themes.length]!;
      await sheet.addTableTheme('t1', { name: `table-custom-${++n}`, headerRowStyle: { bg: { rgb: t.header } }, firstRowStyle: { bg: { rgb: t.band } } });
      stage.say(`addTableTheme: header ${t.header}, first row ${t.band}`);
    };
    await apply(0);
    if (stage.preview) stage.every(1800, (i) => void apply(i + 1));
    else stage.button('Next theme', { onClick: () => void apply(n) });
  },
);
