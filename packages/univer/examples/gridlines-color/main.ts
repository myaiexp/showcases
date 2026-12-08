// Gridline colour: setGridLinesColor recolours the grid and getGridLinesColor reads it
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

  const workbook = univerAPI.createWorkbook({ name: 'Grid colour' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 5, 70);
  sheet.getRange('A1:E6').setValues(Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => (r + 1) * (c + 1))));
  const palette = ['#ff6b6b', '#ffd166', '#06d6a0', '#4dabf7', '#c77dff'];
  stage.every(900, (i) => {
    sheet.setGridLinesColor(palette[i % palette.length]!);
    stage.say('setGridLinesColor("' + sheet.getGridLinesColor() + '")');
  });
  stage.color('Gridlines', { value: '#4dabf7', onInput: (hex) => sheet.setGridLinesColor(hex) });
});
