// Custom range theme: createRangeThemeStyle and registerRangeTheme define a theme with first, second and last rows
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

  const workbook = univerAPI.createWorkbook({ name: 'Custom theme' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 90);
  sheet.getRange('A1:C7').setValues([['Item', 'Qty', 'Cost'], ['Pen', 10, 5], ['Ink', 3, 12], ['Pad', 7, 9], ['Clip', 50, 2], ['Tape', 4, 6], ['Total', 74, 34]]);
  const theme = workbook.createRangeThemeStyle('Stripes', {
    headerRowStyle: { bg: { rgb: '#1f3a5f' }, cl: { rgb: '#ffffff' }, bl: 1 },
    secondRowStyle: { bg: { rgb: '#e8f0fb' } },
    lastRowStyle: { bg: { rgb: '#ffe599' }, bl: 1 },
  });
  workbook.registerRangeTheme(theme);
  stage.onDispose(() => workbook.unregisterRangeTheme('Stripes'));
  const area = sheet.getRange('A1:C7');
  stage.say("registerRangeTheme(createRangeThemeStyle('Stripes', { headerRowStyle, secondRowStyle, lastRowStyle }))");
  stage.every(1600, (i) => {
    if (i % 2) area.useThemeStyle('default'); else area.useThemeStyle('Stripes');
  });
  area.useThemeStyle('Stripes');
});
