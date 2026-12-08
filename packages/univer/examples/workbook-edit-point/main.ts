// Permission points: setPoint(WorkbookPermissionPoint.Edit, false) and FWorkbook.setEditable turn editing off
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

  const workbook = univerAPI.createWorkbook({ name: 'Points' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 76);
  sheet.getRange('A1:C1').setValues([['Item', 'Qty', 'Price']]).setFontWeight('bold');
  sheet.getRange('A2:C4').setValues([['Apples', 4, 0.5], ['Pears', 2, 0.8], ['Plums', 9, 0.25]]);
  const permission = workbook.getWorkbookPermission();
  const unitId = workbook.getId();
  const subUnitId = sheet.getSheetId();
  let n = 0;
  async function tryWrite(): Promise<void> {
    n++;
    await univerAPI.executeCommand('sheet.command.set-range-values', {
      unitId, subUnitId, value: { v: n },
      range: { startRow: 2, endRow: 2, startColumn: 1, endColumn: 1 },
    });
  }
  async function set(edit: boolean): Promise<void> {
    await permission.setPoint(univerAPI.Enum.WorkbookPermissionPoint.Edit, edit);
    // A rejected edit opens a modal alert on the page body, so only write while the point allows it.
    if (permission.canEdit()) await tryWrite();
    stage.say('Edit point = ' + edit + ': canEdit() = ' + permission.canEdit() + (permission.canEdit() ? ', B3 = ' + n : ', the write is skipped'));
  }
  stage.toggle('Workbook editable', { checked: true, onChange: (v) => void set(v) });
  stage.button('setEditable(false)', { onClick: () => workbook.setEditable(false) });
  stage.play(async () => {
    for (;;) {
      await set(false); await stage.wait(1800);
      await set(true); await stage.wait(1800);
    }
  });
});
