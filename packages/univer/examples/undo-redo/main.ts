// Undo and redo: univerAPI.undo() and redo() replay the command history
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

  const workbook = univerAPI.createWorkbook({ name: 'History' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 2, 120);
  sheet.getRange('A1:B1').setValues([['Step', 'Value']]).setFontWeight('bold');
  let n = 0;
  const edit = (): void => {
    n++;
    sheet.getRange(n % 4 + 1, 0).setValue('edit ' + n);
    sheet.getRange(n % 4 + 1, 1).setValue(n * n);
  };
  univerAPI.addEvent(univerAPI.Event.Undo, () => stage.say('Undo'));
  univerAPI.addEvent(univerAPI.Event.Redo, () => stage.say('Redo'));
  stage.button('Edit', { onClick: edit });
  stage.button('Undo', { onClick: () => void univerAPI.undo() });
  stage.button('Redo', { onClick: () => void univerAPI.redo() });
  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        edit(); stage.say('Edit'); await stage.wait(1100);
        await univerAPI.undo(); await stage.wait(1100);
        await univerAPI.redo(); await stage.wait(1100);
      }
    });
  }
});
