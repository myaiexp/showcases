// Hidden gridlines: setHiddenGridlines(true) removes the grid, hasHiddenGridLines reads the state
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

  const workbook = univerAPI.createWorkbook({ name: 'Grid off' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 90);
  sheet.getRange('A1:D1').setValues([['Region', 'Q1', 'Q2', 'Q3']]).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.getRange('A2:D4').setValues([['North', 12, 15, 11], ['South', 9, 14, 18], ['East', 20, 17, 19]]);
  stage.every(1500, (i) => {
    sheet.setHiddenGridlines(i % 2 === 0);
    stage.say('setHiddenGridlines(' + sheet.hasHiddenGridLines() + ')');
  });
  stage.toggle('Hide gridlines', { checked: false, onChange: (v) => sheet.setHiddenGridlines(v) });
});
