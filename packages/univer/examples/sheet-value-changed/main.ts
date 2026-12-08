// Watch value changes: Event.SheetValueChanged reports the ranges whose values changed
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

  const workbook = univerAPI.createWorkbook({ name: 'Changes' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 100);
  sheet.getRange('A1:B1').setValues([['Input', 'Doubled']]).setFontWeight('bold');
  sheet.getRange('B2:B4').setValues([['=A2*2'], ['=A3*2'], ['=A4*2']]);
  univerAPI.addEvent(univerAPI.Event.SheetValueChanged, (params) => {
    const names = params.effectedRanges.map((r) => r.getA1Notation()).join(', ');
    stage.say('SheetValueChanged: ' + names);
    stage.info('effectedRanges: ' + names);
  });
  stage.every(1100, (i) => {
    sheet.getRange(1 + (i % 3), 0).setValue(i * 7 + 1);
  });
});
