// Formula errors: #DIV/0!, #N/A, #VALUE!, #NAME? and #REF! come out of the engine and getFormulaError reads them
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

  const workbook = univerAPI.createWorkbook({ name: 'Errors' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 1, 120).setColumnWidths(1, 2, 80);
  sheet.getRange('C1').setValue(0);
  const rows: [string, string][] = [
    ['=1/C1', 'divide by C1'],
    ['=MATCH("zz",A8:A9,0)', 'no match'],
    ['="a"+1', 'text in math'],
    ['=NOSUCHFUNC(1)', 'unknown name'],
    ['=IFERROR(1/C1,"caught")', 'IFERROR guards it'],
    ['=SUM(A1,B1)', 'fine'],
  ];
  rows.forEach(([f, label], i) => {
    sheet.getRange(i, 0).setValue(label);
    sheet.getRange(i, 1).setValue(f);
  });
  stage.say('Change C1 between 0 and 2 to heal =1/C1');
  stage.every(1300, (i) => sheet.getRange('C1').setValue(i % 2 ? 2 : 0));
  stage.button('Read errors', { onClick: () => stage.info(JSON.stringify(workbook.getAllFormulaError(), null, 1).slice(0, 900)) });
});
