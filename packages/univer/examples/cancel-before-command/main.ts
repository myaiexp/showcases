// Cancel a command: a BeforeCommandExecute listener sets event.cancel = true to keep column B read-only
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

  const workbook = univerAPI.createWorkbook({ name: 'Cancel' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 2, 130);
  sheet.getRange('A1:B1').setValues([['Editable', 'Locked']]).setFontWeight('bold');
  sheet.getRange('A2:B4').setValues([[1, 'B2'], [2, 'B3'], [3, 'B4']]);
  let blocked = 0;
  let on = true;

  univerAPI.addEvent(univerAPI.Event.BeforeCommandExecute, (event) => {
    if (!on || event.id !== 'sheet.command.set-range-values') return;
    const range = (event.params as { range?: { startColumn: number } } | undefined)?.range;
    if (range?.startColumn === 1) {
      event.cancel = true;
      blocked++;
      stage.say('Cancelled a write to column B (' + blocked + ' blocked)');
    }
  });

  const unitId = workbook.getId();
  const subUnitId = sheet.getSheetId();
  const put = (col: number, row: number, v: number): Promise<unknown> =>
    univerAPI.executeCommand('sheet.command.set-range-values', {
      unitId, subUnitId, value: { v },
      range: { startRow: row, endRow: row, startColumn: col, endColumn: col },
    });
  stage.every(1000, (i) => {
    void put(0, 1 + (i % 3), 10 + i);
    void put(1, 1 + (i % 3), 99);
  });
  stage.toggle('Block column B', { checked: true, onChange: (v) => (on = v) });
  stage.say('Column A takes the writes; the listener cancels the ones for column B');
}, { hint: 'Try typing into column B: the command is cancelled, column A accepts edits.' });
