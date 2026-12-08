// Cell events: CellClicked and CellHover give the row and column under the pointer; the card replays the hover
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

  const workbook = univerAPI.createWorkbook({ name: 'Pointer' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 60);
  await stage.rendered(univerAPI);
  let current: { dispose(): void } | undefined;
  function hover(row: number, column: number): void {
    current?.dispose();
    current = sheet.getRange(row, column).highlight({ stroke: '#ff9f1c', fill: 'rgba(255,159,28,0.25)' });
    stage.say('Hover: ' + sheet.getRange(row, column).getA1Notation());
  }
  univerAPI.addEvent(univerAPI.Event.CellHover, ({ row, column }) => hover(row, column));
  univerAPI.addEvent(univerAPI.Event.CellClicked, ({ row, column }) => {
    sheet.getRange(row, column).setValue('x');
  });
  stage.onDispose(() => current?.dispose());
  // Without a pointer the card replays the same handler.
  stage.every(450, (i) => hover(1 + (i % 5), i % 6));
}, { hint: 'Hover over cells: the highlight follows, a click stamps the cell.' });
