// Footer config: footer: { sheetBar, statisticBar, menus, zoomSlider, addSheetButtonConfig } picks which footer parts show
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
          header: false,
          footer: { sheetBar: false, statisticBar: true, menus: false, zoomSlider: true, addSheetButtonConfig: { show: false } },
          disableAutoFocus: true,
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
  stage.say('footer: statisticBar and zoomSlider only; select cells for sums');
  stage.every(1400, (i) => {
    sheet.getRange(i % 2 ? 'B2:B4' : 'A2:D4').activate();
    sheet.zoom(i % 2 ? 1 : 0.8);
  });
});
