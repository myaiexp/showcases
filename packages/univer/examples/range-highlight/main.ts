// Highlight: FRange.highlight draws a coloured frame on a range and returns a disposable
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

  const workbook = univerAPI.createWorkbook({ name: 'Highlight' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 8, 56);
  sheet.getRange('A1:H8').setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => r * 8 + c + 1)));
  await stage.rendered(univerAPI);
  const live: { dispose(): void }[] = [];
  stage.onDispose(() => live.splice(0).forEach((d) => d.dispose()));
  sheet.getRange('A1:B2').highlight();
  live.push(sheet.getRange('C3:E5').highlight({ stroke: '#ff9f1c', fill: 'rgba(255,159,28,0.25)' }));
  stage.say('highlight() defaults, and a custom stroke and fill');
  let extra: { dispose(): void } | undefined;
  stage.every(1200, (i) => {
    extra?.dispose();
    if (i % 2 === 0) {
      const p = sheet.getRange('F6').getRange();
      extra = sheet.getRange('F5:H8').highlight({ stroke: '#06d6a0', fill: 'rgba(6,214,160,0.25)' }, { ...p, actualRow: p.startRow, actualColumn: p.startColumn, isMerged: false, isMergedMainCell: false });
      stage.say('highlight(style, primaryCell) on F5:H8');
    } else extra = undefined;
  });
  stage.onDispose(() => extra?.dispose());
});
