// Switch a running editor between dark and light mode
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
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
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Themes' }).getActiveSheet();
    sheet.getRange('A1:C5').setValues([['Item', 'Qty', 'Total'], ['Pens', 12, 18], ['Ink', 3, 24], ['Paper', 5, 21], ['Tape', 6, 13.8]]);
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    const set = (dark: boolean): void => {
      univerAPI.toggleDarkMode(dark);
      stage.say(`toggleDarkMode(${dark}) -> isDarkMode() = ${univerAPI.isDarkMode()}`);
      stage.info(`isDarkMode(): ${univerAPI.isDarkMode()}`);
    };
    set(true);
    if (stage.preview) stage.every(1700, (i) => set(i % 2 === 1));
    else {
      stage.toggle('Dark mode', { checked: true, onChange: set });
      stage.button('Light', { onClick: () => set(false) });
      stage.button('Dark', { onClick: () => set(true) });
    }
  },
  { frame: true },
);
