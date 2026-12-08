// Two highlight rules by number: at least 70 turns green, under 40 turns red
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
    const area = sheet.getRange('A1:D8');
    sheet.setColumnWidths(0, 4, 64);
    await stage.rendered(univerAPI);

    const scores = (shift: number): number[][] =>
      Array.from({ length: 8 }, (_, r) => Array.from({ length: 4 }, (_, c) => (r * 17 + c * 29 + shift * 13) % 100));
    area.setValues(scores(0));
    // Colours are chosen as they should look in light mode: dark mode inverts their lightness.
    sheet.addConditionalFormattingRule(
      sheet.newConditionalFormattingRule().whenNumberGreaterThanOrEqualTo(70).setBackground('#bbf7d0').setFontColor('#166534').setRanges([area.getRange()]).build(),
    );
    sheet.addConditionalFormattingRule(
      sheet.newConditionalFormattingRule().whenNumberLessThan(40).setBackground('#fecaca').setFontColor('#991b1b').setRanges([area.getRange()]).build(),
    );
    stage.say('>= 70 green, < 40 red');
    stage.every(stage.preview ? 1100 : 1400, (i) => area.setValues(scores(i + 1)));
  },
);
