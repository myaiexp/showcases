// Update a floating image's size and position, then delete it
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

    const makeImage = (w: number, h: number): string => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d')!;
      g.fillStyle = '#0ea5e9';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#fde047';
      g.beginPath();
      g.arc(w / 2, h / 2, h / 3, 0, Math.PI * 2);
      g.fill();
      return c.toDataURL('image/png');
    };
    const make = () =>
      sheet.newOverGridImage().setSource(makeImage(200, 120), univerAPI.Enum.ImageSourceType.BASE64).setColumn(0).setRow(1).setWidth(100).setHeight(60).buildAsync();
    sheet.insertImages([await make()]);

    const resize = async (w: number, h: number, col: number): Promise<void> => {
      const [image] = sheet.getImages();
      if (!image) return;
      const next = await image.toBuilder().setWidth(w).setHeight(h).setColumn(col).buildAsync();
      sheet.updateImages([next]);
      stage.say(`updateImages: ${w} x ${h} at column ${col}`);
    };

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await stage.wait(1400);
          await resize(160, 96, 1);
          await stage.wait(1400);
          await resize(70, 42, 3);
          await stage.wait(1400);
          const [image] = sheet.getImages();
          if (image) sheet.deleteImages([image]);
          stage.say('deleteImages([image])');
          await stage.wait(1200);
          sheet.insertImages([await make()]);
        }
      });
    } else {
      stage.button('Bigger', { onClick: () => void resize(180, 108, 0) });
      stage.button('Smaller, move right', { onClick: () => void resize(70, 42, 3) });
      stage.button('Delete', { onClick: () => { const [i] = sheet.getImages(); if (i) sheet.deleteImages([i]); } });
      stage.button('Insert again', { onClick: () => stage.play(async () => sheet.insertImages([await make()])) });
    }
  },
);
