// A custom primary palette generated from a hue, applied with setTheme (framed)
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, defaultTheme, type Theme } from '@univerjs/presets';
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

    // Hue, 70% saturation and a lightness in percent, as a #rrggbb string.
    const hsl = (h: number, l: number): string => {
      const a = 0.7 * Math.min(l / 100, 1 - l / 100);
      const channel = (n: number): string => {
        const k = (n + h / 30) % 12;
        const v = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(v * 255).toString(16).padStart(2, '0');
      };
      return `#${channel(0)}${channel(8)}${channel(4)}`;
    };
    const customTheme = (hue: number): Theme => ({
      ...defaultTheme,
      primary: {
        ...defaultTheme.primary,
        50: hsl(hue, 96),
        100: hsl(hue, 92),
        200: hsl(hue, 84),
        300: hsl(hue, 74),
        400: hsl(hue, 64),
        500: hsl(hue, 56),
        600: hsl(hue, 48),
        700: hsl(hue, 40),
        800: hsl(hue, 32),
        900: hsl(hue, 24),
      },
    });
    const apply = (hue: number): void => {
      univerAPI.setTheme(customTheme(hue));
      sheet.getRange(`A1:C${2 + (Math.floor(hue / 20) % 4)}`).activate();
      stage.say(`primary palette from hsl(${hue} 70% ...)`);
    };
    apply(270);
    if (stage.preview) stage.every(120, (i) => apply((270 + i * 6) % 360));
    else {
      stage.slider('Hue', { min: 0, max: 359, step: 1, value: 270, onInput: apply });
      stage.info('Click a cell and open a menu: the selection, buttons and highlights use the primary palette.');
    }
  },
  { frame: true },
);
