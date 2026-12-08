// Worksheet protection: getWorksheetPermission().protect() locks the sheet, unprotect() releases it (the script checks canEdit before writing)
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

  const workbook = univerAPI.createWorkbook({ name: 'Protect' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 76);
  sheet.getRange('A1:C1').setValues([['Item', 'Qty', 'Price']]).setFontWeight('bold');
  sheet.getRange('A2:C4').setValues([['Apples', 4, 0.5], ['Pears', 2, 0.8], ['Plums', 9, 0.25]]);
  const permission = sheet.getWorksheetPermission();
  let n = 0;
  // A rejected edit opens a modal alert on the page body, so the script checks canEdit() first.
  function write(): void {
    if (!permission.canEdit()) return;
    n++;
    sheet.getRange('B2').setValue(n);
  }
  async function toggle(on: boolean): Promise<void> {
    if (on) await permission.protect({ name: 'Sheet lock', allowedUsers: [] });
    else await permission.unprotect();
    write();
    stage.say((on ? 'protect()' : 'unprotect()') + ': canEdit() = ' + permission.canEdit() + (permission.canEdit() ? ', B2 = ' + n : ', the write is skipped'));
    stage.info('getPoint(SetCellValue) = ' + permission.getPoint(univerAPI.Enum.WorksheetPermissionPoint.SetCellValue));
  }
  stage.toggle('Protected', { checked: false, onChange: (v) => void toggle(v) });
  stage.play(async () => {
    for (;;) {
      await toggle(true); await stage.wait(1800);
      await toggle(false); await stage.wait(1800);
    }
  });
});
