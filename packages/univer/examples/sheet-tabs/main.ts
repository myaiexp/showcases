// Sheet tabs: create, insertSheet and setActiveSheet build a workbook of several sheets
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
          footer: undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Tabs' });
  workbook.getActiveSheet().setName('First').getRange('A1').setValue('First sheet');
  stage.play(async () => {
    for (;;) {
      const a = workbook.create('Created', 10, 6);
      a.getRange('A1').setValue('create(name, rows, columns)');
      stage.say('create("Created", 10, 6)');
      await stage.wait(1300);
      const b = workbook.insertSheet('Inserted', { index: 0 });
      b.getRange('A1').setValue('insertSheet(name, { index: 0 })');
      stage.say('insertSheet("Inserted", { index: 0 })');
      await stage.wait(1300);
      workbook.setActiveSheet(workbook.getSheets()[1]!);
      stage.say('setActiveSheet -> ' + workbook.getActiveSheet().getSheetName() + ' of ' + workbook.getNumSheets());
      await stage.wait(1300);
      workbook.deleteSheet(a);
      workbook.deleteSheet(b);
      stage.say('deleteSheet x2');
      await stage.wait(1300);
    }
  });
});
