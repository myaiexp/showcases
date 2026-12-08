// Custom menu items: createMenu({ id, title, action }).appendTo() adds a ribbon button and a context-menu entry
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
          ribbonType: 'classic',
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
  let clicks = 0;
  const stamp = (): void => {
    clicks++;
    sheet.getActiveRange()?.setValue('stamp #' + clicks);
  };
  univerAPI.createMenu({ id: 'demo-stamp', title: 'Stamp', tooltip: 'Write a stamp into the selected cell', action: stamp }).appendTo('ribbon.start.others');
  univerAPI.createMenu({ id: 'demo-stamp-ctx', title: 'Stamp this cell', action: stamp }).appendTo('contextMenu.others');
  stage.say("createMenu({ id, title, action }).appendTo('ribbon.start.others')");
  stage.every(1500, (i) => {
    sheet.getRange(1 + (i % 3), 1).activate();
    stamp();
  });
});
