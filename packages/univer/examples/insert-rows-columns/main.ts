// Insert rows and columns: insertRowsBefore, insertRowAfter and insertColumnsAfter shift the cells over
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

  const workbook = univerAPI.createWorkbook({ name: 'Insert' });
  const sheet = workbook.getActiveSheet();
  const labels: string[][] = [];
  for (let r = 0; r < 8; r++) labels.push(Array.from({ length: 6 }, (_, c) => String.fromCharCode(65 + c) + (r + 1)));
  sheet.setColumnWidths(0, 6, 60);
  sheet.getRange(0, 0, 8, 6).setValues(labels);
  stage.play(async () => {
    for (;;) {
      sheet.insertRowsBefore(2, 2); stage.say('insertRowsBefore(2, 2)'); await stage.wait(1300);
      sheet.insertColumnsAfter(1, 1); stage.say('insertColumnsAfter(1, 1)'); await stage.wait(1300);
      await univerAPI.undo(); await univerAPI.undo(); stage.say('undo x2'); await stage.wait(1300);
    }
  });
  stage.button('Insert row at 3', { onClick: () => sheet.insertRowBefore(2) });
  stage.button('Insert column after B', { onClick: () => sheet.insertColumnAfter(1) });
});
