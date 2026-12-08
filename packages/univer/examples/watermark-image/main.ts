// A canvas-drawn logo tiled as an image watermark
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

    const logo = document.createElement('canvas');
    logo.width = 120;
    logo.height = 120;
    const g = logo.getContext('2d')!;
    g.fillStyle = '#0ea5e9';
    g.beginPath();
    g.arc(60, 60, 54, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 64px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('U', 60, 66);
    const url = logo.toDataURL('image/png');

    const mark = (size: number, rotate: number): void => {
      univerAPI.addWatermark(univerAPI.Enum.IWatermarkTypeEnum.Image, {
        url,
        width: size,
        height: size,
        maintainAspectRatio: true,
        originRatio: 1,
        x: 10,
        y: 10,
        repeat: true,
        spacingX: 40,
        spacingY: 40,
        rotate,
        opacity: 0.35,
      });
      stage.say(`addWatermark('image', { width: ${size}, rotate: ${rotate} })`);
    };
    mark(40, 0);
    if (stage.preview) stage.every(1800, (i) => mark(i % 2 ? 40 : 60, i % 2 ? 0 : -25));
    else {
      stage.slider('Size', { min: 24, max: 90, step: 2, value: 40, onInput: (v) => mark(v, 0) });
      stage.button('Remove', { onClick: () => univerAPI.deleteWatermark() });
    }
  },
);
