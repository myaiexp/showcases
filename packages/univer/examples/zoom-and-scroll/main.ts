// Zoom and scroll: setRowCount, setColumnCount, zoom and scrollToCell move the viewport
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

  const workbook = univerAPI.createWorkbook({ name: 'Viewport' });
  const sheet = workbook.getActiveSheet();
  sheet.setRowCount(200).setColumnCount(40);
  const rows: string[][] = [];
  for (let r = 0; r < 60; r++) rows.push(Array.from({ length: 12 }, (_, c) => 'R' + (r + 1) + 'C' + (c + 1)));
  sheet.getRange(0, 0, 60, 12).setValues(rows);
  await stage.rendered(univerAPI);
  const targets = [[40, 6], [5, 9], [55, 1], [0, 0]] as const;
  stage.every(1600, (i) => {
    const [r, c] = targets[i % 4]!;
    sheet.zoom(i % 2 ? 0.8 : 1.2);
    sheet.scrollToCell(r, c, 600);
    stage.say('scrollToCell(' + r + ', ' + c + ', 600), zoom ' + sheet.getZoom());
  });
  stage.slider('Zoom', { min: 0.5, max: 2, step: 0.1, value: 1, onInput: (v) => sheet.zoom(v) });
  stage.button('Scroll state', { onClick: () => stage.info(JSON.stringify(sheet.getScrollState())) });
});
