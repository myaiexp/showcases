// A tiled text watermark set through the Facade and cleared again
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
        plugins: [UniverWatermarkPlugin],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Watermark' }).getActiveSheet();
    sheet.getRange('A1:C6').setValues(Array.from({ length: 6 }, (_, r) => [`Row ${r + 1}`, r * 11, r * r * 3]));
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    const text = (content: string, rotate: number, color: string): void => {
      univerAPI.addWatermark(univerAPI.Enum.IWatermarkTypeEnum.Text, {
        content,
        fontSize: 22,
        color,
        bold: true,
        italic: false,
        direction: 'ltr',
        x: 20,
        y: 20,
        repeat: true,
        spacingX: 60,
        spacingY: 50,
        rotate,
        opacity: 0.3,
      });
      stage.say(`addWatermark('text', { content: '${content}', rotate: ${rotate} })`);
    };

    text('DRAFT', -30, '#dc2626');
    if (stage.preview) {
      const steps: [string, number, string][] = [['DRAFT', -30, '#dc2626'], ['REVIEW', 0, '#2563eb'], ['FINAL', 20, '#16a34a']];
      stage.every(1800, (i) => text(...steps[i % 3]!));
    } else {
      stage.button('Draft', { onClick: () => text('DRAFT', -30, '#dc2626') });
      stage.button('Confidential', { onClick: () => text('CONFIDENTIAL', 0, '#2563eb') });
      stage.button('Remove', { onClick: () => { univerAPI.deleteWatermark(); stage.say('deleteWatermark()'); } });
    }
  },
);
