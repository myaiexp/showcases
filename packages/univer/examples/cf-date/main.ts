// whenDate highlights today and the last seven days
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
    sheet.getRange('A1:B1').setValues([['Date', 'last 7 days']]);
    sheet.setColumnWidths(0, 2, 110);
    await stage.rendered(univerAPI);

    const today = Math.floor((Date.now() - Date.UTC(1899, 11, 30)) / 86400000);
    const offsets = [-20, -9, -6, -3, -1, 0, 1, 4];
    sheet.getRange('A2:A9').setNumberFormat('yyyy-mm-dd');
    sheet.getRange('A2:A9').setValues(offsets.map((d) => [today + d]));
    sheet.getRange('B2:B9').setValues(offsets.map((d) => [d]));
    const period = univerAPI.Enum.ConditionFormatTimePeriodOperatorEnum;
    sheet.addConditionalFormattingRule(
      sheet.newConditionalFormattingRule().whenDate(period.last7Days).setBackground('#fde68a').setRanges([sheet.getRange('A2:A9').getRange()]).build(),
    );
    sheet.addConditionalFormattingRule(
      sheet.newConditionalFormattingRule().whenDate(period.today).setBackground('#bbf7d0').setBold(true).setRanges([sheet.getRange('A2:A9').getRange()]).build(),
    );
    stage.say('last7Days amber, today green; column B is the offset in days');
    stage.every(1700, (i) => {
      sheet.getRange('A2:A9').setValues(offsets.map((d) => [today + d - ((i % 4) * 2)]));
    });
  },
);
