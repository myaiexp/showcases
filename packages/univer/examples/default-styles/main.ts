// Default styles: setDefaultStyle, setColumnDefaultStyle and setRowDefaultStyle style cells that have none of their own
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

  const workbook = univerAPI.createWorkbook({ name: 'Defaults' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 64);
  sheet.getRange('A1:F8').setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 6 }, (_, c) => r * 6 + c)));
  const steps: [string, () => void][] = [
    ['setDefaultStyle({ bg })', () => sheet.setDefaultStyle({ bg: { rgb: '#fff2cc' } })],
    ['setColumnDefaultStyle(3, { bg })', () => sheet.setColumnDefaultStyle(3, { bg: { rgb: '#cfe2f3' } })],
    ['setRowDefaultStyle(1, { bg })', () => sheet.setRowDefaultStyle(1, { bg: { rgb: '#d9ead3' } })],
    ['setColumnDefaultStyle(3, undefined)', () => sheet.setColumnDefaultStyle(3, undefined)],
    ['setRowDefaultStyle(1, undefined)', () => sheet.setRowDefaultStyle(1, undefined)],
    ['setDefaultStyle({})', () => sheet.setDefaultStyle({})],
  ];
  stage.every(1200, (i) => {
    const [t, op] = steps[i % steps.length]!;
    op();
    stage.say(t);
  });
});
