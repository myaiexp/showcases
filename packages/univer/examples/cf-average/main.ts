// setAverage with greaterThan and lessThan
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

    const data = (shift: number): number[][] => Array.from({ length: 8 }, (_, r) => Array.from({ length: 5 }, (_, c) => ((r * 19 + c * 41 + shift * 23) % 90) + 5));
    area.setValues(data(0));
    const op = univerAPI.Enum.ConditionFormatNumberOperatorEnum;
    const ranges = [area.getRange()];
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().setAverage(op.greaterThan).setBackground('#bbf7d0').setRanges(ranges).build());
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().setAverage(op.lessThan).setBackground('#fecaca').setRanges(ranges).build());
    stage.say('above the average green, below red');
    stage.every(1600, (i) => area.setValues(data(i + 1)));
  },
);
