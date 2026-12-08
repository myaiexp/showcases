// A watermark configured when the plugin is registered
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
        plugins: [[UniverWatermarkPlugin, { textWatermarkSettings: { content: 'Hello, Univer!', fontSize: 28, rotate: -20, opacity: 0.3, color: '#7c3aed', spacingX: 40, spacingY: 40 } }]],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Watermark' }).getActiveSheet();
    sheet.getRange('A1:C6').setValues(Array.from({ length: 6 }, (_, r) => [`Row ${r + 1}`, r * 11, r * r * 3]));
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    stage.say('plugins: [[UniverWatermarkPlugin, { textWatermarkSettings }]]');
    if (stage.preview) {
      stage.every(2400, (i) => {
        if (i % 2 === 0) {
          univerAPI.deleteWatermark();
          stage.say('deleteWatermark()');
        } else {
          stage.say('plugins: [[UniverWatermarkPlugin, { textWatermarkSettings }]]');
        }
      });
    } else {
      stage.button('Delete watermark', { onClick: () => univerAPI.deleteWatermark() });
    }
  },
);
