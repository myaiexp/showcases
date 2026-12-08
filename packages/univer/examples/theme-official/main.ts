// Switch between the official themes with setTheme (framed, the theme is page-wide), in light mode
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales, defaultTheme, darkBlueTheme, greenTheme, orangeTheme, purpleTheme, redTheme, yellowTheme } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
        darkMode: false,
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

    const themes = [
      ['default', defaultTheme],
      ['darkBlue', darkBlueTheme],
      ['green', greenTheme],
      ['orange', orangeTheme],
      ['purple', purpleTheme],
      ['red', redTheme],
      ['yellow', yellowTheme],
    ] as const;
    const use = (i: number): void => {
      const [name, theme] = themes[i % themes.length]!;
      univerAPI.setTheme(theme);
      // Selecting a range repaints the selection in the new primary colour; a card has no toolbar to show it.
      sheet.getRange(`A1:C${2 + (i % 4)}`).activate();
      stage.say(`setTheme(${name}Theme)`);
      stage.info(`${name}: primary 600 = ${univerAPI.getCurrentTheme().primary[600]}`);
    };
    use(0);
    if (stage.preview) stage.every(1500, (i) => use(i + 1));
    else stage.select('Theme', { options: themes.map(([name], i) => ({ value: i, label: name })), onChange: use });
  },
  { frame: true },
);
