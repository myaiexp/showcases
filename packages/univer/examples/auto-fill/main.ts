// Auto-fill: FRange.autoFill extends a pattern into a target range, as COPY or SERIES
import { AUTO_FILL_APPLY_TYPE } from '@univerjs/preset-sheets-core';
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

  const workbook = univerAPI.createWorkbook({ name: 'Fill' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 80);
  sheet.getRange('A1:A3').setValues([[2], [4], [6]]).setBackground('#cfe2f3');
  sheet.getRange('B1:B3').setValues([['Mon'], ['Tue'], ['Wed']]).setBackground('#cfe2f3');
  await stage.rendered(univerAPI);
  stage.play(async () => {
    for (;;) {
      sheet.getRange('A4:C12').clear();
      await stage.wait(900);
      await sheet.getRange('A1:A3').autoFill(sheet.getRange('A1:A12'), AUTO_FILL_APPLY_TYPE.SERIES);
      await sheet.getRange('B1:B3').autoFill(sheet.getRange('B1:B12'), AUTO_FILL_APPLY_TYPE.COPY);
      stage.say("autoFill(target, SERIES) in A, COPY in B"); await stage.wait(2200);
    }
  });
});
