// Shrink to fit: setShrinkToFit scales long text down to the cell width, and cancels wrapping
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

  const workbook = univerAPI.createWorkbook({ name: 'Shrink' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 2, 120);
  sheet.getRange('A1:B1').setValues([['Text', 'Mode']]).setFontWeight('bold');
  sheet.getRange('A2:A4').setValues([['A very long label for a narrow cell'], ['Shorter label here'], ['Tiny']]);
  const modes: [string, () => void][] = [
    ['normal', () => { sheet.getRange('A2:A4').setShrinkToFit(false).setWrap(false); }],
    ['setShrinkToFit(true)', () => { sheet.getRange('A2:A4').setShrinkToFit(true); }],
    ['setWrap(true) turns it off', () => { sheet.getRange('A2:A4').setWrap(true); }],
  ];
  stage.every(1500, (i) => {
    const [t, op] = modes[i % modes.length]!;
    op();
    sheet.getRange('B2').setValue(t);
    stage.say(t + ': getShrinkToFit() = ' + sheet.getRange('A2').getShrinkToFit());
  });
});
