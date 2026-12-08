// Name builder: newDefinedNameBuilder sets name, ref, comment and scope; a worksheet name is visible only on that sheet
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

  const workbook = univerAPI.createWorkbook({ name: 'Scoped' });
  const one = workbook.getActiveSheet().setName('One');
  const two = workbook.insertSheet('Two');
  one.setColumnWidths(0, 1, 120); one.setColumnWidths(1, 1, 70); two.setColumnWidths(0, 1, 120); two.setColumnWidths(1, 1, 70);
  one.getRange('A1:B1').setValues([['Global value', 5]]);
  one.getRange('A2:B2').setValues([['Local value', 7]]);
  workbook.insertDefinedNameBuilder(workbook.newDefinedNameBuilder().setName('Global').setRef('One!$B$1').setComment('Workbook scope').build());
  one.insertDefinedName('Local', 'One!$B$2');
  one.getRange('A3:B3').setValues([['Global + Local', '=Global+Local']]);
  two.getRange('A1:B1').setValues([['Global here', '=Global']]);
  two.getRange('A2:B2').setValues([['Local here', '=Local']]);
  workbook.setActiveSheet(one);
  const show = (): void => {
    const names = workbook.getDefinedNames().map((d) => d.getName());
    stage.info('workbook names: ' + names.join(', ') + '\nOne names: ' + one.getDefinedNames().map((d) => d.getName()).join(', ') + '\nTwo names: ' + two.getDefinedNames().map((d) => d.getName()).join(', '));
  };
  show();
  stage.say('Local is scoped to sheet One, so on Two =Local is #NAME?');
  stage.every(1800, (i) => workbook.setActiveSheet(i % 2 ? one : two));
});
