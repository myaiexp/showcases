// Duplicate a sheet: duplicateSheet copies data and format, deleteSheet removes the copy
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
          footer: undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Copy' });
  const base = workbook.getActiveSheet().setName('Base');
  base.getRange('A1:B2').setValues([['Item', 'Qty'], ['Apple', 4]]).setFontWeight('bold').setBackground('#fff2cc');
  stage.play(async () => {
    for (;;) {
      const copy = workbook.duplicateSheet(base);
      copy.getRange('B2').setValue(99);
      stage.say('duplicateSheet(Base) -> ' + copy.getSheetName());
      await stage.wait(1600);
      workbook.deleteSheet(copy);
      workbook.setActiveSheet(base);
      stage.say('deleteSheet(copy)');
      await stage.wait(1300);
    }
  });
});
