// Menu config: menu: { id: { hidden, disabled } } removes or greys out toolbar items by menu item id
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
          ribbonType: 'simple',
          menu: {
            'sheet.command.set-range-bold': { hidden: true },
            'sheet.command.set-range-italic': { disabled: true },
            'sheet.command.set-range-underline': { hidden: false },
          },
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
  let hidden = true;
  stage.every(1800, () => {
    hidden = !hidden;
    univerAPI.updateMenuConfig({
      'sheet.command.set-range-bold': { hidden },
      'sheet.command.set-range-italic': { disabled: hidden },
      'sheet.command.set-range-stroke': { hidden: !hidden },
    });
    stage.say('Bold hidden: ' + hidden + ', Italic disabled: ' + hidden + ', Strikethrough hidden: ' + !hidden);
  });
  stage.toggle('Hide Bold', { checked: true, onChange: (v) => univerAPI.updateMenuConfig({ 'sheet.command.set-range-bold': { hidden: v } }) });
});
