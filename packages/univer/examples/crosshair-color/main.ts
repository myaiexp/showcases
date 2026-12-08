// Change the crosshair colour with SetCrosshairHighlightColorOperation
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { SetCrosshairHighlightColorOperation, UniverSheetsCrosshairHighlightPlugin } from '@univerjs/sheets-crosshair-highlight';
import SheetsCrosshairEnUS from '@univerjs/sheets-crosshair-highlight/locale/en-US';
import '@univerjs/sheets-crosshair-highlight/facade';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsCrosshairEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),

        ],
        plugins: [UniverSheetsCrosshairHighlightPlugin],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Crosshair' }).getActiveSheet();
    sheet.getRange('A1:H9').setValues(Array.from({ length: 9 }, (_, r) => Array.from({ length: 8 }, (_, c) => (r + 1) * (c + 1))));
    sheet.setColumnWidths(0, 8, 40);
    await stage.rendered(univerAPI);

    univerAPI.setCrosshairHighlightEnabled(true);
    // The value is a theme token path, one of the sixteen swatches in the plugin's own menu.
    const paint = (token: string): void => {
      void univerAPI.executeCommand(SetCrosshairHighlightColorOperation.id, { value: token });
      stage.say(`SetCrosshairHighlightColorOperation { value: '${token}' }`);
    };
    const palette = [1, 4, 8, 12].map((n) => `highlight.background.${n}`);
    paint(palette[0]!);
    sheet.getRange(3, 3).activate();
    if (stage.preview) {
      stage.every(900, (i) => {
        if (i % 3 === 0) paint(palette[(i / 3) % 4]!);
        sheet.getRange((i * 2) % 9, (i * 3) % 8).activate();
      });
    } else {
      stage.select('Colour', { options: palette.map((p) => ({ value: p, label: p })), onChange: paint });
    }
  },
);
