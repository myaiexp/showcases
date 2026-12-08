// setRank: the top 3 values in green and the bottom 20 percent in red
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
    const area = sheet.getRange('A1:E8');
    sheet.setColumnWidths(0, 5, 54);
    await stage.rendered(univerAPI);

    const data = (shift: number): number[][] => Array.from({ length: 8 }, (_, r) => Array.from({ length: 5 }, (_, c) => ((r * 31 + c * 47 + shift * 29) % 97) + 1));
    area.setValues(data(0));
    const ranges = [area.getRange()];
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().setRank({ isBottom: false, isPercent: false, value: 3 }).setBackground('#bbf7d0').setRanges(ranges).build());
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().setRank({ isBottom: true, isPercent: true, value: 20 }).setBackground('#fecaca').setRanges(ranges).build());
    stage.say('top 3 green, bottom 20% red');
    stage.every(1600, (i) => area.setValues(data(i + 1)));
  },
);
