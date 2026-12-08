// Freeze panes: setFrozenRows, setFrozenColumns and setFreeze keep headers in view while the rest scrolls
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(import.meta.url, async (stage) => {
  const { univerAPI } = stage.own(
    createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
      darkMode: true,
      presets: [
        UniverSheetsCorePreset({
          container: stage.pane(),
          header: !stage.preview,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Freeze' });
  const sheet = workbook.getActiveSheet();
  const rows: (string | number)[][] = [];
  for (let r = 0; r < 40; r++) rows.push(Array.from({ length: 12 }, (_, c) => (r === 0 ? 'Col ' + (c + 1) : r * 10 + c)));
  sheet.setColumnCount(20);
  sheet.getRange(0, 0, 40, 12).setValues(rows);
  sheet.getRange('A1:L1').setFontWeight('bold').setBackground('#cfe2f3');
  sheet.setColumnWidths(0, 12, 64);
  await stage.rendered(univerAPI);
  const steps: [string, () => void][] = [
    ['setFrozenRows(1)', () => sheet.setFrozenRows(1)],
    ['setFrozenColumns(2)', () => sheet.setFrozenColumns(2)],
    ['setFreeze({ xSplit: 1, ySplit: 1, startRow: 2, startColumn: 2 })', () => sheet.setFreeze({ xSplit: 1, ySplit: 1, startRow: 2, startColumn: 2 })],
    ['cancelFreeze()', () => sheet.cancelFreeze()],
  ];
  sheet.setFrozenRows(1);
  stage.every(1800, (i) => {
    const [text, op] = steps[i % steps.length]!;
    op();
    sheet.scrollToCell(15 + (i % 4) * 5, 4 + (i % 3));
    stage.say(text);
    stage.info('getFreeze(): ' + JSON.stringify(sheet.getFreeze()));
  });
});
