// darkMode false: an editor that opens light (framed)
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
        darkMode: false,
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

    const sheet = univerAPI.createWorkbook({ name: 'Themes' }).getActiveSheet();
    sheet.getRange('A1:C6').setValues([['Item', 'Qty', 'Total'], ['Pens', 12, 18], ['Ink', 3, 24], ['Paper', 5, 21], ['Tape', 6, 13.8], ['Glue', 4, 12.4]]);
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    stage.say('darkMode: false');
    stage.info(`isDarkMode(): ${univerAPI.isDarkMode()}`);
    stage.every(1400, (i) => sheet.getRange('B2:B6').setValues([0, 1, 2, 3, 4].map((r) => [((r + i) * 7) % 20])));
  },
  { frame: true },
);
