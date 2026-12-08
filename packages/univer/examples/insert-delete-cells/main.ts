// Insert and delete cells: insertCells and deleteCells shift the neighbours along rows or columns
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

  const workbook = univerAPI.createWorkbook({ name: 'Cells' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 5, 56);
  const base = [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 7], [5, 6, 7, 8]];
  const reset = (): void => { sheet.getRange('A1:D5').setValues(base); };
  reset();
  const { Dimension } = univerAPI.Enum;
  const steps: [string, () => void][] = [
    ['A1:B2.insertCells(COLUMNS)', () => sheet.getRange('A1:B2').insertCells(Dimension.COLUMNS)],
    ['A1:B2.insertCells(ROWS)', () => sheet.getRange('A1:B2').insertCells(Dimension.ROWS)],
    ['A1:B2.deleteCells(COLUMNS)', () => sheet.getRange('A1:B2').deleteCells(Dimension.COLUMNS)],
    ['A1:B2.deleteCells(ROWS)', () => sheet.getRange('A1:B2').deleteCells(Dimension.ROWS)],
  ];
  sheet.getRange('A1:B2').setBackground('#cfe2f3');
  stage.play(async () => {
    for (;;) {
      for (const [text, op] of steps) { reset(); await stage.wait(900); op(); stage.say(text); await stage.wait(1500); }
    }
  });
  steps.forEach(([text, op]) => stage.button(text, { onClick: () => { reset(); op(); } }));
});
