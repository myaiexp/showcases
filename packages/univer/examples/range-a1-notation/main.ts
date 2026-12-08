// Addressing ranges: getRange by A1 text, row/column numbers, whole column and whole row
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

  const workbook = univerAPI.createWorkbook({ name: 'Addresses' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 8, 56);
  await stage.rendered(univerAPI);
  const forms: [string, () => ReturnType<typeof sheet.getRange>][] = [
    ["getRange('B2:C3')", () => sheet.getRange('B2:C3')],
    ['getRange(4, 3, 2, 3)', () => sheet.getRange(4, 3, 2, 3)],
    ["getRange('E:E')", () => sheet.getRange('E:E')],
    ["getRange('6:6')", () => sheet.getRange('6:6')],
    ["getRange('Sheet1!A1')", () => sheet.getRange('Sheet1!A1')],
  ];
  let off: { dispose(): void } | undefined;
  stage.onDispose(() => off?.dispose());
  stage.every(1400, (i) => {
    const [text, make] = forms[i % forms.length]!;
    off?.dispose();
    const r = make();
    off = r.highlight({ stroke: '#ff9f1c', fill: 'rgba(255,159,28,0.28)' });
    stage.say(text + '  ->  ' + r.getA1Notation());
  });
});
