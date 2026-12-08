// The plugin's userWatermarkSettings option, which watermarks with the current user
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { UniverWatermarkPlugin } from '@univerjs/watermark';
import '@univerjs/watermark/facade';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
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
        plugins: [[UniverWatermarkPlugin, { userWatermarkSettings: { name: true, email: true, uid: true, fontSize: 18, color: '#dc2626', rotate: -25, opacity: 0.3, spacingX: 30, spacingY: 30 } }]],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Watermark' }).getActiveSheet();
    sheet.getRange('A1:C6').setValues(Array.from({ length: 6 }, (_, r) => [`Row ${r + 1}`, r * 11, r * r * 3]));
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    stage.say('userWatermarkSettings: name, email and uid of the current user');
    stage.every(1500, (i) => sheet.getRange('B2:B6').setValues([0, 1, 2, 3, 4].map((r) => [(r * 13 + i * 5) % 50])));
    if (!stage.preview) stage.info('The page has no signed-in user, so the watermark shows the SDK\'s default user.');
  },
);
