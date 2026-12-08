// Follow the selection: Event.SelectionChanged and onSelectionChange report the active ranges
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

  const workbook = univerAPI.createWorkbook({ name: 'Selection' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 4, 100);
  sheet.getRange('A1').setValue('Selected:').setFontWeight('bold');
  await stage.rendered(univerAPI);
  univerAPI.addEvent(univerAPI.Event.SelectionChanged, ({ selections }) => {
    const text = selections
      .map((s) => sheet.getRange(s.startRow, s.startColumn, s.endRow - s.startRow + 1, s.endColumn - s.startColumn + 1).getA1Notation())
      .join(' + ');
    sheet.getRange('B1').setValue(text);
    stage.info('selections: ' + JSON.stringify(selections.map((s) => [s.startRow, s.startColumn, s.endRow, s.endColumn])));
  });
  const targets = ['B3', 'C5:D6', 'A4:B8', 'D2'];
  stage.every(1000, (i) => {
    const t = targets[i % targets.length]!;
    sheet.getRange(t).activate();
    stage.say('activate() on ' + t);
  });
}, { hint: 'Click or drag across cells.' });
