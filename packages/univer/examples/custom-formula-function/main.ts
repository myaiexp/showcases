// Custom formula: getFormula().registerFunction adds a CUSTOMSUM function the engine calls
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

  const workbook = univerAPI.createWorkbook({ name: 'Custom' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 80);
  const engine = univerAPI.getFormula();
  // The function receives each argument already evaluated; numbers arrive as numbers.
  stage.own(
    engine.registerFunction(
      'CUSTOMSUM',
      (...args: unknown[]) => args.reduce<number>((sum, a) => sum + (Number(a) || 0), 0),
      'Adds its arguments',
    ),
  );
  sheet.getRange('A1:A3').setValues([[1], [2], [3]]);
  sheet.getRange('B1:B3').setFormulas([['=CUSTOMSUM(A1,A2)'], ['=CUSTOMSUM(A1:A3)'], ['=CUSTOMSUM(A3,10,100)']]);
  stage.say('=CUSTOMSUM(...) is JavaScript the formula engine calls');
  stage.every(1000, (i) => sheet.getRange('A' + (1 + (i % 3))).setValue(i + 2));
});
