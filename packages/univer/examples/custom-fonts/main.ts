// Fonts: customFontFamily adds choices to the font dropdown and addFonts appends more at runtime
import { FontCategory } from '@univerjs/preset-sheets-core';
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
          header: true,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
          customFontFamily: { list: [{ value: 'Georgia', label: 'Georgia', category: FontCategory.SERIF }, { value: 'Courier New', label: 'Courier New', category: FontCategory.MONOSPACE }] },
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'UI' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 90);
  sheet.getRange('A1:D4').setValues([['Item', 'Qty', 'Price', 'Total'], ['Apples', 4, 0.5, '=B2*C2'], ['Pears', 2, 0.8, '=B3*C3'], ['Plums', 9, 0.25, '=B4*C4']]);
  sheet.getRange('A1:D1').setFontWeight('bold');
  await stage.rendered(univerAPI);
  const fonts = ['Georgia', 'Courier New', 'Garamond', 'Arial Black'];
  sheet.getRange('A6').setValue('Pick a font from the dropdown');
  univerAPI.addFonts([{ value: 'Garamond', label: 'Garamond', category: FontCategory.SANS_SERIF }]);
  stage.say("customFontFamily + addFonts: Georgia, Courier New, Trebuchet MS");
  stage.every(1200, (i) => sheet.getRange('A2:D4').setFontFamily(fonts[i % fonts.length]!));
});
