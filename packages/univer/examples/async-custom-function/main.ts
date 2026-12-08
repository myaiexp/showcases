// Async custom formula: registerAsyncFunction returns a Promise and the cell updates when it resolves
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

  const workbook = univerAPI.createWorkbook({ name: 'Async' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 90);
  const engine = univerAPI.getFormula();
  stage.own(
    engine.registerAsyncFunction('SLOWSQUARE', async (value: unknown) => {
      // stage.after, not stage.wait: a wait rejects on dispose, inside the formula engine.
      await new Promise<void>((resolve) => stage.after(600, resolve));
      return Number(value) ** 2;
    }, 'Squares a number after a short wait'),
  );
  sheet.getRange('A1:B1').setValues([['Input', 'SLOWSQUARE']]).setFontWeight('bold');
  sheet.getRange('A2:A4').setValues([[2], [3], [4]]);
  sheet.getRange('B2:B4').setFormulas([['=SLOWSQUARE(A2)'], ['=SLOWSQUARE(A3)'], ['=SLOWSQUARE(A4)']]);
  stage.say('An async function resolves after 600 ms; the cell then fills in');
  stage.every(1600, (i) => sheet.getRange('A' + (2 + (i % 3))).setValue(i + 5));
});
