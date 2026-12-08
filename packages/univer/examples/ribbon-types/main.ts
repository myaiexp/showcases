// Ribbon layouts: ribbonType and setRibbonType switch the toolbar between classic, grid, collapsed and simple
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
  const types = ['classic', 'grid', 'collapsed', 'simple'] as const;
  stage.every(2200, (i) => {
    const t = types[(i + 1) % 4]!;
    univerAPI.setRibbonType(t);
    stage.say("setRibbonType('" + t + "')");
  });
  stage.select<(typeof types)[number]>('Ribbon', { options: types.map((t) => ({ value: t, label: t })), value: 'classic', onChange: (t) => univerAPI.setRibbonType(t) });
});
