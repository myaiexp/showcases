// Four text rules, one per column, matching case-insensitively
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
    sheet.getRange('A1:D1').setValues([['contains "an"', 'starts "p"', 'ends "s"', '= "plum"']]);
    sheet.setColumnWidths(0, 4, 76);
    await stage.rendered(univerAPI);

    const words = ['Banana', 'Plum', 'Pears', 'mango', 'Apples', 'PLUM', 'Orange', 'peach'];
    const cell = (col: string) => [sheet.getRange(`${col}2:${col}9`).getRange()];
    const rule = (name: 'whenTextContains' | 'whenTextStartsWith' | 'whenTextEndsWith' | 'whenTextEqualTo', text: string, col: string, bg: string) =>
      sheet.newConditionalFormattingRule()[name](text).setBackground(bg).setRanges(cell(col)).build();
    sheet.addConditionalFormattingRule(rule('whenTextContains', 'an', 'A', '#fde68a'));
    sheet.addConditionalFormattingRule(rule('whenTextStartsWith', 'p', 'B', '#bbf7d0'));
    sheet.addConditionalFormattingRule(rule('whenTextEndsWith', 's', 'C', '#bfdbfe'));
    sheet.addConditionalFormattingRule(rule('whenTextEqualTo', 'plum', 'D', '#fbcfe8'));
    stage.say('text rules ignore case');
    const put = (shift: number): void => {
      sheet.getRange('A2:D9').setValues(words.map((_, r) => [0, 1, 2, 3].map((c) => words[(r + c * 3 + shift) % words.length]!)));
    };
    put(0);
    stage.every(1500, (i) => put(i + 1));
  },
);
