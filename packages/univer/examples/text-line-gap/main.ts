// Line gap: sheets.textLineGap adds pixels between the lines of wrapped cell text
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
          sheets: { textLineGap: 8 },
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Gap' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 2, 130);
  sheet.getRange('A1:B1').setValues([['Wrapped text', 'textLineGap: 8']]).setFontWeight('bold');
  sheet.getRange('A2:B2').setValues([['Lines of text sit further apart when the gap is wide enough to see.', 'Same sentence in the next cell, same gap, same wrap.']]).setWrap(true);
  await stage.rendered(univerAPI);
  sheet.autoResizeRows(1, 1);
  stage.say('textLineGap: 8 adds 8 px between wrapped lines');
});
