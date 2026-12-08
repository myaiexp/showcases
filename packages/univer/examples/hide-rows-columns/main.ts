// Hide rows and columns: hideRows, hideColumns, showRows and showColumns toggle visibility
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

  const workbook = univerAPI.createWorkbook({ name: 'Hide' });
  const sheet = workbook.getActiveSheet();
  const labels: string[][] = [];
  for (let r = 0; r < 8; r++) labels.push(Array.from({ length: 6 }, (_, c) => String.fromCharCode(65 + c) + (r + 1)));
  sheet.setColumnWidths(0, 6, 60);
  sheet.getRange(0, 0, 8, 6).setValues(labels);
  stage.play(async () => {
    for (;;) {
      sheet.hideRows(1, 3); stage.say('hideRows(1, 3)'); await stage.wait(1300);
      sheet.hideColumns(2, 2); stage.say('hideColumns(2, 2)'); await stage.wait(1300);
      sheet.showRows(1, 3); sheet.showColumns(2, 2); stage.say('showRows(1, 3), showColumns(2, 2)'); await stage.wait(1300);
    }
  });
  stage.button('hideRow(2:2)', { onClick: () => sheet.hideRow(sheet.getRange('2:2')) });
  stage.button('unhideRow(2:2)', { onClick: () => sheet.unhideRow(sheet.getRange('2:2')) });
});
