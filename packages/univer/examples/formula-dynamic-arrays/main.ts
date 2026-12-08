// Dynamic arrays: SEQUENCE, FILTER and UNIQUE spill their results into the cells below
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

  const workbook = univerAPI.createWorkbook({ name: 'Spill' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 90);
  sheet.getRange('A1:B1').setValues([['Name', 'Score']]).setFontWeight('bold');
  sheet.getRange('A2:B9').setValues([['Ada', 9], ['Bo', 3], ['Cy', 7], ['Di', 5], ['Ed', 8], ['Flo', 2], ['Gus', 6], ['Hal', 4]]);
  sheet.getRange('D1:F1').setValues([['Min', 5, 'SEQUENCE']]).setFontWeight('bold');
  sheet.getRange('D2').setFormula('=FILTER(A2:A9,B2:B9>=E1)');
  sheet.getRange('F2').setFormula('=SEQUENCE(4,1,10,10)');
  stage.say('D2 holds one formula: =FILTER(A2:A9,B2:B9>=E1) spills down');
  stage.every(1100, (i) => sheet.getRange('E1').setValue(2 + (i % 8)));
  stage.slider('Min score', { min: 1, max: 10, step: 1, value: 5, onInput: (v) => sheet.getRange('E1').setValue(v) });
});
