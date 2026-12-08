// Rich text cell: newRichText().insertText().setStyle() builds styled runs for setRichTextValueForCell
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

  const workbook = univerAPI.createWorkbook({ name: 'Rich' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 1, 260).setRowHeightsForced(0, 4, 34);
  function build(word: string) {
    return univerAPI.newRichText()
      .insertText('Hello ' + word + ' and more')
      .setStyle(0, 5, { bl: 1, cl: { rgb: '#c81e1e' } })
      .setStyle(6, 6 + word.length, { it: 1, cl: { rgb: '#1e5bc8' }, fs: 20 });
  }
  const words = ['World', 'Univer', 'Sheets', 'cells'];
  sheet.getRange('A1').setRichTextValueForCell(build('World'));
  sheet.getRange('A2:A3').setRichTextValues([[build('rich')], [build('text')]]);
  stage.say('newRichText().insertText(...).setStyle(from, to, style)');
  stage.every(1300, (i) => {
    sheet.getRange('A1').setRichTextValueForCell(build(words[i % words.length]!));
    const value = sheet.getRange('A1').getValue(true);
    stage.info('getValue(true).toPlainText() = ' + JSON.stringify(typeof value === 'object' && value ? value.toPlainText() : value));
  });
});
