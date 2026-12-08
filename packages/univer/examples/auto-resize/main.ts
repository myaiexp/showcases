// Auto-fit: autoResizeColumns and autoResizeRows size lines to their text content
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

  const workbook = univerAPI.createWorkbook({ name: 'Fit' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 60).setRowHeightsForced(0, 4, 22);
  sheet.getRange('A1:C1').setValues([['Short', 'A much longer heading', 'Mid text']]);
  sheet.getRange('A2:C2').setValues([['x', 'wrapped body text that needs more room than the row allows', 'ok']]).setWrap(true);
  sheet.getRange('A3:C3').setValues([['Tall', 'one', 'two']]);
  await stage.rendered(univerAPI);
  const fit = (): void => { sheet.autoResizeColumns(0, 3); sheet.autoResizeRows(0, 3); };
  stage.play(async () => {
    for (;;) {
      sheet.setColumnWidths(0, 3, 60).setRowHeightsForced(0, 3, 22);
      stage.say('Narrow columns and short rows'); await stage.wait(1300);
      fit();
      stage.say('autoResizeColumns(0, 3) + autoResizeRows(0, 3)'); await stage.wait(1800);
    }
  });
  stage.button('Auto-fit', { onClick: fit });
});
