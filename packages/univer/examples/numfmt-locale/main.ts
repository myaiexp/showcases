// Number format locale: FWorkbook.setNumfmtLocal switches decimal and thousands separators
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

  const workbook = univerAPI.createWorkbook({ name: 'Locale' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 2, 100);
  sheet.getRange('A1:A3').setValues([[1234.567], [98765.4321], [0.5]]).setNumberFormat('#,##0.00');
  sheet.getRange('B1:B3').setFormulas([['=A1*2'], ['=A2*2'], ['=A3*2']]).setNumberFormat('#,##0.00');
  const locales = ['en', 'de', 'fr', 'ja'] as const;
  function use(l: (typeof locales)[number]): void {
    workbook.setNumfmtLocal(l);
    stage.say('setNumfmtLocal("' + l + '"): A1 shows ' + sheet.getRange('A1').getDisplayValue());
  }
  stage.every(1400, (i) => use(locales[i % locales.length]!));
  stage.select<(typeof locales)[number]>('Locale', { options: locales.map((l) => ({ value: l, label: l })), value: 'en', onChange: use });
});
