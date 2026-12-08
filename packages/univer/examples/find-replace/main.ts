// Replace all matches, or one at a time with findNext and replaceWithAsync
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsFindReplacePreset } from '@univerjs/preset-sheets-find-replace';
import SheetsFindEnUS from '@univerjs/preset-sheets-find-replace/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsFindEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsFindReplacePreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Find' }).getActiveSheet();
    const data = [['red car'], ['blue car'], ['red bike'], ['green bus'], ['red train'], ['car park']];
    sheet.getRange('A1:A6').setValues(data);
    sheet.setColumnWidths(0, 1, 160);
    await stage.rendered(univerAPI);

    const area = sheet.getRange('A1:A6');
    const replaceAll = async (from: string, to: string): Promise<void> => {
      const finder = await univerAPI.createTextFinderAsync(from);
      if (!finder) return;
      const count = await finder.replaceAllWithAsync(to);
      stage.say(`replaceAllWithAsync('${to}'): ${count} replaced`);
    };
    const replaceOne = async (from: string, to: string): Promise<void> => {
      const finder = await univerAPI.createTextFinderAsync(from);
      if (!finder) return;
      const match = finder.findNext();
      const done = await finder.replaceWithAsync(to);
      stage.say(`replaceWithAsync: ${match?.getA1Notation() ?? 'no match'} -> ${done}`);
    };

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await stage.wait(1500);
          await replaceAll('red', 'GREEN');
          await stage.wait(1800);
          await replaceAll('GREEN', 'red');
          await stage.wait(1500);
        }
      });
    } else {
      stage.button('Replace all red with pink', { onClick: () => void replaceAll('red', 'pink') });
      stage.button('Replace next car with tram', { onClick: () => void replaceOne('car', 'tram') });
      stage.button('Reset', { onClick: () => area.setValues(data) });
    }
  },
);
