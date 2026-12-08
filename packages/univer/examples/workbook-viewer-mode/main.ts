// Workbook modes: getWorkbookPermission().setMode switches between editor, commenter and viewer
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

  const workbook = univerAPI.createWorkbook({ name: 'Modes' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 76);
  sheet.getRange('A1:C1').setValues([['Item', 'Qty', 'Price']]).setFontWeight('bold');
  sheet.getRange('A2:C4').setValues([['Apples', 4, 0.5], ['Pears', 2, 0.8], ['Plums', 9, 0.25]]);
  const permission = workbook.getWorkbookPermission();
  const unitId = workbook.getId();
  const subUnitId = sheet.getSheetId();
  async function attempt(n: number): Promise<void> {
    await univerAPI.executeCommand('sheet.command.set-range-values', {
      unitId, subUnitId, value: { v: n },
      range: { startRow: 1, endRow: 1, startColumn: 1, endColumn: 1 },
    });
  }
  let n = 10;
  async function mode(m: 'viewer' | 'editor' | 'commenter'): Promise<void> {
    await permission.setMode(m);
    // A rejected edit opens a modal alert on the page body, so only write while canEdit() allows it.
    if (permission.canEdit()) {
      n++;
      await attempt(n);
    }
    stage.say('setMode("' + m + '"): canEdit() = ' + permission.canEdit() + (permission.canEdit() ? ', B2 = ' + sheet.getRange('B2').getValue() : ', the write is skipped'));
  }
  stage.select<'viewer' | 'editor' | 'commenter'>('Mode', {
    options: [{ value: 'editor', label: 'editor' }, { value: 'commenter', label: 'commenter' }, { value: 'viewer', label: 'viewer' }],
    value: 'editor', onChange: (m) => void mode(m),
  });
  stage.play(async () => {
    for (;;) {
      await mode('viewer'); await stage.wait(1800);
      await mode('editor'); await stage.wait(1800);
    }
  });
});
