// A canvas-drawn picture placed over the grid with the over-grid image builder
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
    sheet.getRange('A1:C1').setValues([['Photo', '', 'Caption']]);
    sheet.getRange('C2:C3').setValues([['Drawn in code'], ['as a PNG data URL']]);
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    const makeImage = (w: number, h: number, a: string, b: string): string => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d')!;
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, a);
      grad.addColorStop(1, b);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath();
      g.arc(w * 0.3, h * 0.32, h * 0.16, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(w * 0.45, h * 0.5);
      g.lineTo(w * 0.7, h * 0.8);
      g.lineTo(w * 0.85, h * 0.62);
      g.lineTo(w, h);
      g.fill();
      return c.toDataURL('image/png');
    };

    const place = async (row: number, size: number): Promise<void> => {
      const image = await sheet
        .newOverGridImage()
        .setSource(makeImage(240, 150, '#f97316', '#7c3aed'), univerAPI.Enum.ImageSourceType.BASE64)
        .setColumn(0)
        .setRow(row)
        .setWidth(size * 1.6)
        .setHeight(size)
        .buildAsync();
      sheet.insertImages([image]);
    };
    await place(1, 110);
    stage.say('newOverGridImage().setSource(...).setColumn(0).setRow(1) ... buildAsync()');
    stage.info(`images on the sheet: ${sheet.getImages().length}`);
    if (stage.preview) {
      stage.every(2200, () => {
        const [first] = sheet.getImages();
        if (first) sheet.deleteImages([first]);
        else void place(1, 110);
      });
    }
  },
);
