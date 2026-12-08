// Font styles from conditional formatting rules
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
    sheet.getRange('A1:D1').setValues([['bold', 'italic', 'underline', 'strike']]);
    sheet.setColumnWidths(0, 4, 72);
    await stage.rendered(univerAPI);

    const put = (shift: number): void => {
      sheet.getRange('A2:D8').setValues(Array.from({ length: 7 }, (_, r) => Array.from({ length: 4 }, (_, c) => (r * 13 + c * 7 + shift * 11) % 50)));
    };
    put(0);
    const col = (c: string) => [sheet.getRange(`${c}2:${c}8`).getRange()];
    const base = () => sheet.newConditionalFormattingRule().whenNumberGreaterThan(25);
    sheet.addConditionalFormattingRule(base().setBold(true).setFontColor('#b91c1c').setRanges(col('A')).build());
    sheet.addConditionalFormattingRule(base().setItalic(true).setFontColor('#1d4ed8').setRanges(col('B')).build());
    sheet.addConditionalFormattingRule(base().setUnderline(true).setFontColor('#047857').setRanges(col('C')).build());
    sheet.addConditionalFormattingRule(base().setStrikethrough(true).setFontColor('#6b7280').setRanges(col('D')).build());
    stage.say('values above 25 get a text style');
    stage.every(1500, (i) => put(i + 1));
  },
);
