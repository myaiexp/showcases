// createFilter on a range, read it with getFilter, remove it again
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsFilterPreset } from '@univerjs/preset-sheets-filter';
import SheetsFilterEnUS from '@univerjs/preset-sheets-filter/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsFilterEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsFilterPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Filter' }).getActiveSheet();
    sheet.getRange('A1:C9').setValues([
      ['Fruit', 'Qty', 'Region'],
      ['Apples', 12, 'North'],
      ['Pears', 7, 'South'],
      ['Plums', 21, 'North'],
      ['Cherries', 4, 'East'],
      ['Grapes', 16, 'South'],
      ['Figs', 9, 'East'],
      ['Limes', 30, 'North'],
      ['Kiwis', 11, 'South'],
    ]);
    sheet.setColumnWidths(0, 3, 84);
    await stage.rendered(univerAPI);

    const range = sheet.getRange('A1:C9');
    const report = (): void => {
      const filter = sheet.getFilter();
      stage.info(`sheet.getFilter() -> ${filter ? `FFilter on ${filter.getRange().getA1Notation()}` : 'null'}`);
    };
    const add = (): void => {
      // createFilter returns null when the sheet already has one.
      range.createFilter();
      stage.say('range.createFilter(): the header row gets filter buttons');
      report();
    };
    const remove = (): void => {
      sheet.getFilter()?.remove();
      stage.say('filter.remove(): the buttons go');
      report();
    };

    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          add();
          await stage.wait(1800);
          remove();
          await stage.wait(1800);
        }
      });
    } else {
      add();
      stage.button('Create filter', { onClick: add });
      stage.button('Remove filter', { onClick: remove });
    }
  },
);
