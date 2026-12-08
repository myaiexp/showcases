// range.sort with an array of sort keys: the second key breaks ties of the first
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsSortPreset } from '@univerjs/preset-sheets-sort';
import SheetsSortEnUS from '@univerjs/preset-sheets-sort/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsSortEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsSortPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Sort' }).getActiveSheet();
    sheet.getRange('A1:C1').setValues([['Fruit', 'Qty', 'Region']]);
    const data = [
      ['Plums', 21, 'North'],
      ['Apples', 12, 'North'],
      ['Kiwis', 11, 'South'],
      ['Cherries', 4, 'East'],
      ['Limes', 30, 'North'],
      ['Figs', 9, 'East'],
      ['Pears', 7, 'South'],
      ['Grapes', 16, 'South'],
    ];
    sheet.getRange('A2:C9').setValues(data);
    sheet.setColumnWidths(0, 3, 84);
    await stage.rendered(univerAPI);

    const body = sheet.getRange('A2:C9');
    const run = async (): Promise<void> => {
      body.setValues(data);
      stage.say('unsorted');
      await stage.wait(1500);
      body.sort([{ column: 2, ascending: true }, { column: 1, ascending: false }]);
      stage.say('sort([{ column: 2 }, { column: 1, ascending: false }])');
      stage.info('Region ascending, then Qty descending within each region');
    };

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await run();
          await stage.wait(2400);
        }
      });
    } else {
      stage.play(run);
      stage.button('Shuffle and sort again', { onClick: () => stage.play(run) });
    }
  },
);
