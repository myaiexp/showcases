// Range themes: getRegisteredRangeThemes lists the built-in themes and useThemeStyle paints a range with one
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

  const workbook = univerAPI.createWorkbook({ name: 'Themes' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 80);
  sheet.getRange('A1:D8').setValues([['Name', 'Q1', 'Q2', 'Q3'], ['Ada', 4, 6, 8], ['Bo', 3, 5, 9], ['Cy', 7, 2, 6], ['Di', 5, 5, 5], ['Ed', 8, 4, 7], ['Flo', 2, 9, 3], ['Gus', 6, 6, 6]]);
  const themes = workbook.getRegisteredRangeThemes();
  const pick = themes.filter((t) => t !== 'default').slice(0, 8);
  const area = sheet.getRange('A1:D8');
  area.useThemeStyle('default');
  stage.every(1300, (i) => {
    const t = i % 9 === 8 ? 'default' : pick[i % pick.length]!;
    area.useThemeStyle(t);
    stage.say('useThemeStyle("' + t + '")');
  });
  stage.select('Theme', { options: themes.map((t) => ({ value: t, label: t })), value: 'default', onChange: (t) => { area.useThemeStyle(t); stage.info('getUsedThemeStyle(): ' + area.getUsedThemeStyle()); } });
  stage.button('removeThemeStyle', { onClick: () => { const t = area.getUsedThemeStyle(); if (t) area.removeThemeStyle(t); } });
});
