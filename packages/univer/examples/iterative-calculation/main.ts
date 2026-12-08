// Circular references: setCalculationSettings turns on iterative calculation, getCircularReferences lists the cycle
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

  const workbook = univerAPI.createWorkbook({ name: 'Circular' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 1, 100).setColumnWidths(1, 2, 140);
  sheet.getRange('A1:A3').setValues([['A1'], ['=A3/2+8'], ['=A2/2']]);
  sheet.getRange('B2:B3').setValues([['<- A2 = A3/2 + 8'], ['<- A3 = A2/2']]);
  const engine = univerAPI.getFormula();
  async function mode(on: boolean): Promise<void> {
    workbook.setCalculationSettings({ iterativeCalculation: on, maxIterations: 100, maxChange: 0.001 });
    engine.executeCalculation();
    await engine.onCalculationResultApplied();
    stage.say('iterativeCalculation = ' + on + ': A2 = ' + sheet.getRange('A2').getDisplayValue() + ', A3 = ' + sheet.getRange('A3').getDisplayValue());
    stage.info(JSON.stringify(workbook.getCalculationSettings()) + '\n' + JSON.stringify(workbook.getCircularReferences(), null, 1).slice(0, 600));
  }
  stage.toggle('Iterative calculation', { checked: false, onChange: (v) => void mode(v) });
  stage.play(async () => {
    for (;;) {
      await mode(false); await stage.wait(1800);
      await mode(true); await stage.wait(2200);
    }
  });
});
