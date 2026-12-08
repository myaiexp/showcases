// Calculation mode: formula.initialFormulaComputing decides whether stale cached results are recomputed on load
import { CalculationMode } from '@univerjs/preset-sheets-core';
import type { IWorkbookData } from '@univerjs/presets';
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
          formula: { initialFormulaComputing: CalculationMode.NO_CALCULATION },
        }),
      ],
    }),
  );

  const data = {
    id: 'stale', name: 'Stale', sheetOrder: ['s'],
    sheets: {
      s: {
        id: 's', name: 'Stale', rowCount: 10, columnCount: 4,
        columnData: { 0: { w: 110 }, 1: { w: 70 } },
        cellData: {
          0: { 0: { v: 'Item' }, 1: { v: 'Qty' } },
          1: { 0: { v: 'Cached 999' }, 1: { f: '=2+3', v: 999 } },
          2: { 0: { v: 'No cache' }, 1: { f: '=4*5' } },
          3: { 0: { v: 'Stale SUM' }, 1: { f: '=SUM(10,20)', v: -1 } },
        },
      },
    },
  } as unknown as IWorkbookData;
  const workbook = univerAPI.createWorkbook(data);
  const sheet = workbook.getActiveSheet();
  stage.say('NO_CALCULATION: B2 is ' + sheet.getRange('B2').getValue() + ' as loaded (the snapshot cached 999)');
  stage.play(async () => {
    await stage.wait(2200);
    univerAPI.getFormula().executeCalculation();
    await univerAPI.getFormula().onCalculationResultApplied();
    stage.say('executeCalculation(): B2 is now ' + sheet.getRange('B2').getValue() + ' and B3 ' + sheet.getRange('B3').getValue());
  });
  // A running counter shows the sheet is live while the stale cells stay as they are.
  sheet.getRange('A6').setValue('Ticks');
  stage.every(800, (i) => sheet.getRange('B6').setValue(i));
  stage.button('executeCalculation()', { onClick: () => univerAPI.getFormula().executeCalculation() });
});
