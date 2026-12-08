// Three images with Position, Both and None anchors over a column that widens and narrows
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsDrawingPreset, SheetDrawingAnchorType } from '@univerjs/preset-sheets-drawing';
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
    sheet.getRange('A1:C1').setValues([['Position', 'Both', 'None']]);
    sheet.setColumnWidths(0, 3, 80);
    sheet.setRowHeights(1, 3, 36);
    await stage.rendered(univerAPI);

    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 120;
    const g = c.getContext('2d')!;
    g.fillStyle = '#e11d48';
    g.fillRect(0, 0, 160, 120);
    g.fillStyle = '#fff';
    g.fillRect(20, 20, 120, 80);
    const src = c.toDataURL('image/png');

    const anchors = [SheetDrawingAnchorType.Position, SheetDrawingAnchorType.Both, SheetDrawingAnchorType.None];
    const images = [];
    for (const [col, anchor] of anchors.entries()) {
      images.push(
        await sheet.newOverGridImage().setSource(src, univerAPI.Enum.ImageSourceType.BASE64).setColumn(col).setRow(1).setWidth(70).setHeight(70).setAnchorType(anchor).buildAsync(),
      );
    }
    sheet.insertImages(images);

    const widen = (w: number): void => {
      sheet.setColumnWidths(0, 1, w);
      stage.say(`column A is ${w}px wide`);
    };
    if (stage.preview) {
      stage.every(1700, (i) => widen(i % 2 ? 80 : 150));
    } else {
      stage.slider('Width of column A', { min: 50, max: 220, step: 10, value: 80, onInput: widen });
    }
  },
);
