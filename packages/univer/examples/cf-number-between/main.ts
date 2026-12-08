// whenNumberBetween on column A and whenNumberNotBetween on column B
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
    sheet.getRange('A1:B1').setValues([['30..60', 'outside 30..60']]);
    sheet.setColumnWidths(0, 2, 100);
    await stage.rendered(univerAPI);

    const data = (shift: number): number[][] => Array.from({ length: 9 }, (_, r) => {
      const v = (r * 23 + shift * 17) % 100;
      return [v, v];
    });
    sheet.getRange('A2:B10').setValues(data(0));
    const col = (a1: string) => [sheet.getRange(a1).getRange()];
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenNumberBetween(30, 60).setBackground('#fde68a').setRanges(col('A2:A10')).build());
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenNumberNotBetween(30, 60).setBackground('#bfdbfe').setRanges(col('B2:B10')).build());
    stage.say('A: between 30 and 60, B: not between');
    stage.every(1500, (i) => sheet.getRange('A2:B10').setValues(data(i + 1)));
  },
);
