// Text layout: setWrap, setWrapStrategy, setTextRotation and alignment lay a long string out in a cell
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

  const workbook = univerAPI.createWorkbook({ name: 'Layout' });
  const sheet = workbook.getActiveSheet();
  const text = 'The quick brown fox jumps';
  sheet.setColumnWidths(0, 4, 100).setRowHeightsForced(0, 3, 60);
  sheet.getRange('A1:D1').setValues([['Overflow', 'Wrap', 'Clip', 'Rotate']]).setFontWeight('bold');
  sheet.getRange('A2:D2').setValues([[text, text, text, text]]);
  const { WrapStrategy } = univerAPI.Enum;
  sheet.getRange('B2').setWrap(true);
  sheet.getRange('C2').setWrapStrategy(WrapStrategy.CLIP);
  sheet.getRange('A2:D2').setVerticalAlignment('middle');
  stage.say('setWrap(true), setWrapStrategy(CLIP), setTextRotation(angle)');
  stage.every(500, (i) => sheet.getRange('D2').setTextRotation((i * 10) % 90));
});
