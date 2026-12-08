// Name as formula: setFormula on the defined name builder makes the name a reusable calculation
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

  const workbook = univerAPI.createWorkbook({ name: 'Formula names' });
  const sheet = workbook.getActiveSheet().setName('Sheet1');
  sheet.setColumnWidths(0, 3, 120);
  sheet.getRange('A1').setValue(5);
  workbook.insertDefinedNameBuilder(workbook.newDefinedNameBuilder().setName('Double').setFormula('=2*Sheet1!$A$1').build());
  sheet.getRange('B1:B2').setFormulas([['=Double'], ['=Double+1']]);
  sheet.getRange('C1:C2').setValues([['<- =Double'], ['<- =Double+1']]);
  stage.say("setFormula('=2*Sheet1!$A$1') behind the name Double");
  stage.every(1200, (i) => sheet.getRange('A1').setValue(i + 2));
  stage.button('Edit name to 3*A1', {
    onClick: () => {
      const d = workbook.getDefinedName('Double');
      if (d) workbook.updateDefinedNameBuilder(d.toBuilder().setFormula('=3*Sheet1!$A$1').build());
    },
  });
  stage.button('Delete name', { onClick: () => workbook.deleteDefinedName('Double') });
});
