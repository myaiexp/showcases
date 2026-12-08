// Style precedence: sheets.isRowStylePrecedeColumnStyle decides whether a row style beats a column style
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
          sheets: { isRowStylePrecedeColumnStyle: true },
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Precedence' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 5, 70);
  sheet.getRange('A1:E5').setValues(Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => 'r' + (r + 1) + 'c' + (c + 1))));
  sheet.setColumnDefaultStyle(1, { bg: { rgb: '#cfe2f3' } });
  sheet.setRowDefaultStyle(1, { bg: { rgb: '#d9ead3' } });
  stage.say('isRowStylePrecedeColumnStyle: true, so B2 is green (the row) not blue (the column)');
});
