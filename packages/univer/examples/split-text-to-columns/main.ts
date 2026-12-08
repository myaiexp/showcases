// Split text: splitTextToColumns breaks "1,2,3" into cells by a delimiter, merging repeats when asked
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

  const workbook = univerAPI.createWorkbook({ name: 'Split' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 64);
  const range = sheet.getRange('A1:A3');
  const { SplitDelimiterType: D } = univerAPI.Enum;
  const cases: [string, string[][], () => void][] = [
    ['splitTextToColumns(true)', [['A'], ['1,2,3'], ['4,,5,6']], () => range.splitTextToColumns(true)],
    ['splitTextToColumns(false)', [['A'], ['1,2,3'], ['4,,5,6']], () => range.splitTextToColumns(false)],
    ['(true, Semicolon | Comma)', [['A'], ['1;;2;3'], ['1;,2;3']], () => range.splitTextToColumns(true, D.Semicolon | D.Comma)],
    ['(false, Semicolon | Comma)', [['A'], ['1;;2;3'], ['1;,2;3']], () => range.splitTextToColumns(false, D.Semicolon | D.Comma)],
  ];
  stage.play(async () => {
    for (;;) {
      for (const [text, input, op] of cases) {
        sheet.getRange('A1:F3').clear();
        range.setValues(input); stage.say('Input in A1:A3'); await stage.wait(1100);
        op(); stage.say(text); await stage.wait(1700);
      }
    }
  });
});
