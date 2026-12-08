// Crosshair highlighting on, driven by the selection
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { UniverSheetsCrosshairHighlightPlugin } from '@univerjs/sheets-crosshair-highlight';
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
    const report = (): void => stage.info(`getCrosshairHighlightEnabled() = ${univerAPI.getCrosshairHighlightEnabled()}`);
    report();
    if (stage.preview) {
      stage.every(500, (i) => {
        const on = Math.floor(i / 12) % 2 === 0;
        if (i % 12 === 0) {
          univerAPI.setCrosshairHighlightEnabled(on);
          stage.say(`setCrosshairHighlightEnabled(${on})`);
        }
        sheet.getRange((i * 3) % 9, (i * 5) % 8).activate();
      });
    } else {
      stage.say('Click cells to move the crosshair');
      stage.toggle('Crosshair highlight', { checked: true, onChange: (on) => { univerAPI.setCrosshairHighlightEnabled(on); report(); } });
    }
  },
);
