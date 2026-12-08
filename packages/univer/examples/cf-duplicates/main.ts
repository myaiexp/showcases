// Duplicates in red, unique values in green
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
    sheet.getRange('A1:B1').setValues([['Name', 'Plan']]);
    sheet.setColumnWidths(0, 2, 90);
    await stage.rendered(univerAPI);

    const names = ['Apple', 'apple', 'Pear', 'Plum', 'Pear', 'Fig', 'Lime', 'Plum'];
    const plans = ['Free', 'Pro', 'Free', 'Team', 'Pro', 'Free', 'Team', 'Pro'];
    const put = (shift: number): void => {
      sheet.getRange('A2:B9').setValues(names.map((_, r) => [names[(r + shift) % 8]!, plans[(r * 3 + shift) % 8]!]));
    };
    put(0);
    const ranges = [sheet.getRange('A2:B9').getRange()];
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().setDuplicateValues().setBackground('#fecaca').setRanges(ranges).build());
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().setUniqueValues().setBackground('#bbf7d0').setRanges(ranges).build());
    stage.say('duplicate red, unique green (case ignored)');
    stage.every(1600, (i) => put(i + 1));
  },
);
