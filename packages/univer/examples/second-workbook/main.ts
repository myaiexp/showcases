// Two workbooks: createWorkbook with makeCurrent: false, switched with setCurrent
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

  const first = univerAPI.createWorkbook({ id: 'book-a', name: 'Book A' });
  first.getActiveSheet().getRange('A1:A2').setValues([['Workbook A'], ['the first one']]).setFontWeight('bold');
  const second = univerAPI.createWorkbook({ id: 'book-b', name: 'Book B' }, { makeCurrent: false });
  second.getActiveSheet().getRange('A1:A2').setValues([['Workbook B'], ['created with makeCurrent: false']]).setFontWeight('bold');
  let k = 0;
  const flip = (): void => {
    k++;
    const id = k % 2 ? 'book-b' : 'book-a';
    univerAPI.setCurrent(id);
    stage.say('setCurrent("' + id + '") -> active is ' + univerAPI.getActiveWorkbook()?.getName());
  };
  stage.every(1600, flip);
  stage.button('Switch workbook', { onClick: flip });
});
