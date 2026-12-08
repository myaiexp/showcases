// UI parts: setUIVisible(BuiltInUIPart.HEADER | TOOLBAR | FOOTER, visible) hides and shows the chrome around the grid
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
          footer: undefined,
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
  const { BuiltInUIPart } = univerAPI.Enum;
  const parts = [['HEADER', BuiltInUIPart.HEADER], ['TOOLBAR', BuiltInUIPart.TOOLBAR], ['FOOTER', BuiltInUIPart.FOOTER]] as const;
  stage.every(1500, (i) => {
    const [name, part] = parts[i % 3]!;
    const next = !univerAPI.isUIVisible(part);
    univerAPI.setUIVisible(part, next);
    stage.say('setUIVisible(' + name + ', ' + next + ')');
  });
  for (const [name, part] of parts) {
    stage.toggle(name, { checked: true, onChange: (v) => univerAPI.setUIVisible(part, v) });
  }
});
