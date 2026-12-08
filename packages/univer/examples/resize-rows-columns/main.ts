// Resize: setColumnWidths, setRowHeights and setRowHeightsForced change sizes in pixels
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

  const workbook = univerAPI.createWorkbook({ name: 'Resize' });
  const sheet = workbook.getActiveSheet();
  const labels: string[][] = [];
  for (let r = 0; r < 8; r++) labels.push(Array.from({ length: 6 }, (_, c) => String.fromCharCode(65 + c) + (r + 1)));
  sheet.setColumnWidths(0, 6, 60);
  sheet.getRange(0, 0, 8, 6).setValues(labels);
  stage.every(900, (i) => {
    const w = 40 + ((i * 25) % 80);
    const h = 20 + ((i * 9) % 40);
    sheet.setColumnWidths(0, 3, w);
    sheet.setRowHeights(0, 3, h);
    sheet.setRowHeightsForced(5, 2, 14 + (i % 3) * 14);
    stage.say('widths A:C ' + w + 'px, heights 1:3 ' + h + 'px, forced rows 6:7');
  });
  stage.slider('Column A width', { min: 20, max: 200, step: 5, value: 60, onInput: (v) => sheet.setColumnWidth(0, v) });
  stage.slider('Row 1 height', { min: 10, max: 120, step: 5, value: 24, onInput: (v) => sheet.setRowHeight(0, v) });
});
