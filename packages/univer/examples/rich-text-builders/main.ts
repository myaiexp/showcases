// Style builders: newTextStyle, newTextDecoration and newParagraphStyle compose reusable styles for rich text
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

  const workbook = univerAPI.createWorkbook({ name: 'Builders' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 1, 300).setRowHeightsForced(0, 3, 40);
  const underline = univerAPI.newTextDecoration().setShow(true).setColor({ rgb: '#0000ff' }).setLineType(univerAPI.Enum.TextDecoration.SINGLE);
  const textStyle = univerAPI.newTextStyle().setFontFamily('Georgia').setFontSize(16).setBold(true).setColor({ rgb: '#b45f06' }).setUnderline(underline).build();
  const text = univerAPI.newRichText().insertText('Built from style builders').setStyle(0, 9, textStyle);
  sheet.getRange('A1').setRichTextValueForCell(text);
  sheet.getRange('A2').setValue('newTextStyle().setFontFamily().setBold().setUnderline(newTextDecoration())').setWrap(true);
  stage.say('Builders return read-only style values once build() is called');
  let n = 0;
  stage.every(1200, () => {
    n++;
    const s = univerAPI.newTextStyle().setFontSize(12 + (n % 4) * 4).setColor({ rgb: n % 2 ? '#38761d' : '#b45f06' }).setBold(true).build();
    sheet.getRange('A1').setRichTextValueForCell(univerAPI.newRichText().insertText('Built from style builders').setStyle(0, 9, s));
  });
});
