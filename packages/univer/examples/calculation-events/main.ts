// Calculation events: calculationStart, calculationEnd and onCalculationResultApplied around executeCalculation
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

  const workbook = univerAPI.createWorkbook({ name: 'Calc' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 76);
  sheet.getRange('A1:A4').setValues([[1], [2], [3], ['=SUM(A1:A3)']]);
  sheet.getRange('B1:B4').setValues([['=A1*10'], ['=A2*10'], ['=A3*10'], ['=RAND()']]);
  const engine = univerAPI.getFormula();
  const log: string[] = [];
  const say = (t: string): void => { log.unshift(t); log.length = Math.min(8, log.length); stage.say(t); stage.info(log.join('\n')); };
  stage.own(engine.calculationStart(() => say('calculationStart')));
  stage.own(engine.calculationEnd(() => say('calculationEnd')));
  stage.own(engine.calculationResultApplied(() => say('calculationResultApplied')));
  stage.every(1500, () => engine.executeCalculation());
  stage.button('executeCalculation()', { onClick: () => engine.executeCalculation() });
  stage.button('stopCalculation()', { onClick: () => engine.stopCalculation() });
});
