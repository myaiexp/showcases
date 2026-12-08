// stopIfTrue on a higher-priority rule hides the background rule below it
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import SheetsCfEnUS from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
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
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsCfEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsConditionalFormattingPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'CF' }).getActiveSheet();
    sheet.getRange('A1:B1').setValues([['Name', 'Score']]);
    sheet.getRange('A2:B8').setValues([['a', 95], ['b', 60], ['c', 90], ['d', 30], ['e', 82], ['f', 55], ['g', 70]]);
    sheet.setColumnWidths(0, 2, 90);
    await stage.rendered(univerAPI);

    const ranges = [sheet.getRange('B2:B8').getRange()];
    const apply = (stop: boolean): void => {
      sheet.clearConditionalFormatRules();
      // A newly added rule goes to the top of the list, so the lower-priority background rule goes in first.
      const background = sheet.newConditionalFormattingRule().whenNumberGreaterThanOrEqualTo(50).setBackground('#bbf7d0').setRanges(ranges).build();
      const priority = sheet.newConditionalFormattingRule().whenNumberGreaterThanOrEqualTo(80).setBold(true).setRanges(ranges).build();
      sheet.addConditionalFormattingRule(background);
      sheet.addConditionalFormattingRule({ ...priority, stopIfTrue: stop });
      stage.say(stop ? '>= 80 stops the chain: bold, no green' : '>= 80 bold and green');
    };

    if (stage.preview) {
      stage.every(1800, (i) => apply(i % 2 === 0));
      apply(false);
    } else {
      apply(true);
      stage.toggle('stopIfTrue on the >= 80 rule', { checked: true, onChange: apply });
    }
  },
);
