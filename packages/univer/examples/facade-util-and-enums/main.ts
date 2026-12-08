// Facade utilities and enums: Util.tools converts column numbers and letters, Enum holds the numeric constants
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

  const workbook = univerAPI.createWorkbook({ name: 'Util' });
  const sheet = workbook.getActiveSheet().setName('Columns');
  sheet.setColumnWidths(0, 3, 90);
  sheet.getRange('A1:C1').setValues([['Index', 'chatAtABC', 'ABCatNum']]).setFontWeight('bold');

  const { tools } = univerAPI.Util;
  function fill(from: number): void {
    const rows: (string | number)[][] = [];
    for (let i = from; i < from + 12; i++) {
      const letters = tools.chatAtABC(i);
      rows.push([i, letters, tools.ABCatNum(letters)]);
    }
    sheet.getRange(1, 0, rows.length, 3).setValues(rows);
  }
  fill(0);
  stage.say('Util.tools.chatAtABC(26) = ' + tools.chatAtABC(26) + ', ABCatNum("AB") = ' + tools.ABCatNum('AB'));

  stage.every(900, (i) => fill((i + 1) * 3));
  stage.text('Column letters', {
    value: 'XFD',
    on: 'input',
    onChange: (v) => stage.info('ABCatNum(' + JSON.stringify(v) + ') = ' + tools.ABCatNum(v.toUpperCase())),
  });
  stage.info(
    'Enum.UniverInstanceType.UNIVER_SHEET = ' + univerAPI.Enum.UniverInstanceType.UNIVER_SHEET +
      '\nEnum.LifecycleStages.Rendered = ' + univerAPI.Enum.LifecycleStages.Rendered,
  );
});
