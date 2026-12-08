// A tiled worksheet background image set from a data URL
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
    sheet.getRange('A1:C5').setValues(Array.from({ length: 5 }, (_, r) => [`Row ${r + 1}`, r * 7, r * r]));
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    const tile = (a: string, b: string): string => {
      const c = document.createElement('canvas');
      c.width = 40;
      c.height = 40;
      const g = c.getContext('2d')!;
      g.fillStyle = a;
      g.fillRect(0, 0, 40, 40);
      g.fillStyle = b;
      g.fillRect(0, 0, 20, 20);
      g.fillRect(20, 20, 20, 20);
      return c.toDataURL('image/png');
    };
    const apply = (i: number): void => {
      if (i % 3 === 2) {
        sheet.deleteBackgroundImage();
        stage.say('deleteBackgroundImage()');
      } else {
        sheet.setBackgroundImage(i % 3 ? tile('#fed7aa', '#fdba74') : tile('#bfdbfe', '#93c5fd'));
        stage.say('setBackgroundImage(dataUrl)');
      }
      stage.info(`getBackgroundImage() -> ${sheet.getBackgroundImage() ? 'a data URL' : 'none'}`);
    };
    apply(0);
    if (stage.preview) stage.every(1800, (i) => apply(i + 1));
    else {
      stage.button('Blue tiles', { onClick: () => apply(0) });
      stage.button('Orange tiles', { onClick: () => apply(1) });
      stage.button('Delete', { onClick: () => apply(2) });
    }
  },
);
