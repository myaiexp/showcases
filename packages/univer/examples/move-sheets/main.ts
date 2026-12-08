// Move sheets: moveSheet reorders tabs to an index, onto SheetMoved events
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
          footer: undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Order' });
  const names = ['Alpha', 'Beta', 'Gamma', 'Delta'];
  const sheets = names.map((n, i) => (i === 0 ? workbook.getActiveSheet().setName(n) : workbook.insertSheet(n)));
  sheets.forEach((s, i) => s.setTabColor(['#e06666', '#f6b26b', '#93c47d', '#6fa8dc'][i]!));
  univerAPI.addEvent(univerAPI.Event.SheetMoved, () => {
    stage.say('SheetMoved -> ' + workbook.getSheets().map((s) => s.getSheetName()).join(' | '));
  });
  stage.every(1200, (i) => {
    workbook.moveSheet(sheets[i % 4]!, (i * 3 + 1) % 4);
  });
});
