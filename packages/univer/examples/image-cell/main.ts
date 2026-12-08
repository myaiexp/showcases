// Pictures stored in cells with insertCellImageAsync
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
    sheet.getRange('A1:B1').setValues([['Swatch', 'Name']]);
    sheet.getRange('B2:B4').setValues([['Coral'], ['Teal'], ['Gold']]);
    sheet.setColumnWidths(0, 1, 90);
    sheet.setColumnWidths(1, 1, 90);
    sheet.setRowHeights(1, 3, 50);
    await stage.rendered(univerAPI);

    const swatch = (colour: string): string => {
      const c = document.createElement('canvas');
      c.width = 90;
      c.height = 50;
      const g = c.getContext('2d')!;
      g.fillStyle = colour;
      g.fillRect(0, 0, 90, 50);
      g.fillStyle = 'rgba(255,255,255,0.4)';
      g.fillRect(0, 0, 90, 14);
      return c.toDataURL('image/png');
    };
    const colours = ['#f97316', '#0d9488', '#eab308', '#7c3aed'];
    const fill = async (shift: number): Promise<void> => {
      for (let r = 0; r < 3; r++) await sheet.getRange(`A${r + 2}`).insertCellImageAsync(swatch(colours[(r + shift) % 4]!));
      stage.say('insertCellImageAsync(dataUrl) in A2:A4');
    };
    await fill(0);
    if (stage.preview) stage.every(1800, (i) => void fill(i + 1));
    else stage.button('Next colours', { onClick: () => stage.play(() => fill(Math.floor(Math.random() * 4))) });
  },
);
