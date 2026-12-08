// Hide and show sheets: hideSheet and showSheet toggle a tab without deleting it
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

  const workbook = univerAPI.createWorkbook({ name: 'Hide' });
  const a = workbook.getActiveSheet().setName('Public');
  const b = workbook.insertSheet('Secret');
  const c = workbook.insertSheet('Archive');
  workbook.setActiveSheet(a);
  b.setTabColor('#e06666');
  c.setTabColor('#6fa8dc');
  stage.every(1200, (i) => {
    const s = i % 2 ? b : c;
    if (s.isSheetHidden()) s.showSheet(); else s.hideSheet();
    stage.say('Secret hidden: ' + b.isSheetHidden() + ', Archive hidden: ' + c.isSheetHidden());
  });
});
