// Cross-sheet formulas: Data!A1 references and a 3D range (Jan:Mar!B2) read other sheets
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

  const workbook = univerAPI.createWorkbook({ name: 'Months' });
  const summary = workbook.getActiveSheet().setName('Summary');
  const months = ['Jan', 'Feb', 'Mar'].map((m, i) => {
    const s = workbook.insertSheet(m);
    s.getRange('A2:B2').setValues([['Sales', (i + 1) * 100]]);
    return s;
  });
  workbook.setActiveSheet(summary);
  summary.setColumnWidths(0, 2, 150);
  summary.getRange('A1:A4').setValues([['Jan'], ['Feb'], ['Mar'], ['3D total']]).setFontWeight('bold');
  summary.getRange('B1:B4').setValues([['=Jan!B2'], ['=Feb!B2'], ['=Mar!B2'], ['=SUM(Jan:Mar!B2)']]);
  stage.say('=SUM(Jan:Mar!B2) adds B2 on every sheet from Jan to Mar');
  stage.every(1200, (i) => {
    months[i % 3]!.getRange('B2').setValue(((i * 37) % 9 + 1) * 100);
  });
});
