// setOpacity, setRotate and setCrop on a floating image
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsDrawingPreset } from '@univerjs/preset-sheets-drawing';
import SheetsDrawingEnUS from '@univerjs/preset-sheets-drawing/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsDrawingEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsDrawingPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Images' }).getActiveSheet();
    sheet.setColumnWidths(0, 6, 60);
    await stage.rendered(univerAPI);

    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 160;
    const g = c.getContext('2d')!;
    g.fillStyle = '#16a34a';
    g.fillRect(0, 0, 240, 160);
    g.fillStyle = '#fef08a';
    for (let i = 0; i < 5; i++) g.fillRect(20 + i * 44, 20 + (i % 2) * 60, 30, 70);
    const image = await sheet
      .newOverGridImage()
      .setSource(c.toDataURL('image/png'), univerAPI.Enum.ImageSourceType.BASE64)
      .setColumn(1)
      .setRow(1)
      .setWidth(150)
      .setHeight(100)
      .buildAsync();
    sheet.insertImages([image]);
    const live = () => sheet.getImages()[0];

    if (stage.preview) {
      stage.every(100, (i) => {
        const img = live();
        if (!img) return;
        img.setOpacity(0.35 + 0.65 * Math.abs(Math.sin(i / 12)));
        img.setRotate(Math.round(((i * 4) % 360)));
      });
      stage.say('setOpacity and setRotate every 100 ms');
    } else {
      stage.slider('Opacity', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => live()?.setOpacity(v) });
      stage.slider('Rotate', { min: 0, max: 360, step: 5, value: 0, onInput: (v) => live()?.setRotate(v) });
      stage.slider('Crop top %', { min: 0, max: 50, step: 5, value: 0, onInput: (v) => live()?.setCrop(v / 100, 0, 0, 0) });
      stage.slider('Crop right %', { min: 0, max: 50, step: 5, value: 0, onInput: (v) => live()?.setCrop(0, 0, 0, v / 100) });
    }
  },
);
