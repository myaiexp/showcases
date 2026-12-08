// Text format: DEFAULT_TEXT_FORMAT_EXCEL keeps a leading zero, while a bare "012.0" would be parsed
import { DEFAULT_TEXT_FORMAT_EXCEL } from '@univerjs/presets';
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
          disableTextFormatAlert: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Text' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 84);
  sheet.getRange('A1:C1').setValues([['Typed', 'General', 'Text format']]).setFontWeight('bold');
  const typed = ['012.0', '007', '1e3', '2025-01-01'];
  typed.forEach((t, i) => {
    sheet.getRange(i + 1, 0).setValue("'" + t);
    sheet.getRange(i + 1, 1).setValue(Number(t) || t);
    sheet.getRange(i + 1, 2).setNumberFormat(DEFAULT_TEXT_FORMAT_EXCEL).setValue(t);
  });
  stage.say('Column C is DEFAULT_TEXT_FORMAT_EXCEL, so what you set is what you keep');
  stage.every(1500, (i) => sheet.getRange(1 + (i % 4), 2).setValue(typed[(i + 1) % 4]!));
});
