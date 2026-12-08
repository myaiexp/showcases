// Clearing: clearContent drops values, clearFormat drops styles, clear drops both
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

  const workbook = univerAPI.createWorkbook({ name: 'Clear' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 90);
  const fill = (): void => {
    sheet.getRange('A1:C4').setValues([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]]).setFontWeight('bold').setBackground('#fff2cc').setFontColor('#cc0000');
  };
  fill();
  const ops: [string, () => void][] = [
    ['clearContent()', () => sheet.getRange('A1:C4').clearContent()],
    ['clearFormat()', () => sheet.getRange('A1:C4').clearFormat()],
    ['clear()', () => sheet.getRange('A1:C4').clear()],
  ];
  stage.play(async () => {
    for (;;) {
      for (const [text, op] of ops) {
        fill(); stage.say('Filled and styled A1:C4'); await stage.wait(1200);
        op(); stage.say(text); await stage.wait(1400);
      }
    }
  });
  ops.forEach(([text, op]) => stage.button(text, { onClick: () => { fill(); op(); } }));
});
