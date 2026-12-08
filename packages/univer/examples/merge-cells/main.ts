// Merging: merge, mergeAcross and mergeVertically combine cells; breakApart splits them again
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

  const workbook = univerAPI.createWorkbook({ name: 'Merge' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 70);
  const all = sheet.getRange('A1:F4');
  all.setValues([['a', 'b', 'c', 'd', 'e', 'f'], ['g', 'h', 'i', 'j', 'k', 'l'], ['m', 'n', 'o', 'p', 'q', 'r'], ['s', 't', 'u', 'v', 'w', 'x']]);
  all.setHorizontalAlignment('center').setVerticalAlignment('middle');
  sheet.setRowHeightsForced(0, 4, 36);
  const ops: [string, () => void][] = [
    ['A1:B2.merge()', () => sheet.getRange('A1:B2').merge()],
    ['D1:F2.mergeAcross()', () => sheet.getRange('D1:F2').mergeAcross()],
    ['A3:C4.mergeVertically()', () => sheet.getRange('A3:C4').mergeVertically()],
  ];
  stage.play(async () => {
    for (;;) {
      for (const [text, op] of ops) { op(); stage.say(text + '  (' + sheet.getMergedRanges().length + ' merged)'); await stage.wait(1400); }
      all.breakApart(); stage.say('breakApart()'); await stage.wait(1400);
    }
  });
  stage.button('Merge A1:B2', { onClick: () => sheet.getRange('A1:B2').merge() });
  stage.button('Break apart', { onClick: () => all.breakApart() });
});
