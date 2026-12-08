// Scrollbars: sheets.scrollConfig sets bar size, thumb and track colours, and which axes show a bar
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
          header: false,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
          sheets: { scrollConfig: { barSize: 14, thumbMargin: 3, thumbBackgroundColor: '#ff9f1c', thumbHoverBackgroundColor: '#ffbf69', thumbActiveBackgroundColor: '#e07a00', trackBackgroundColor: '#2a2d36', trackBorderColor: '#2a2d36' } },
        }),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Scroll' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnCount(60).setRowCount(120);
  sheet.getRange(0, 0, 60, 30).setValues(Array.from({ length: 60 }, (_, r) => Array.from({ length: 30 }, (_, c) => r * 30 + c)));
  await stage.rendered(univerAPI);
  stage.say('sheets.scrollConfig: thick orange thumbs on a dark track');
  stage.every(1200, (i) => sheet.scrollToCell((i * 7) % 50, (i * 3) % 25, 500));
});
