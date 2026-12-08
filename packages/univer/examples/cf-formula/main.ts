// A row-wide highlight from a formula rule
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
    sheet.getRange('A1:C1').setValues([['Region', 'Actual', 'Target']]);
    sheet.setColumnWidths(0, 3, 90);
    await stage.rendered(univerAPI);

    const regions = ['North', 'South', 'East', 'West', 'Centre', 'Coast', 'Hills'];
    const put = (shift: number): void => {
      sheet.getRange('A2:C8').setValues(regions.map((r, i) => [r, ((i * 37 + shift * 19) % 60) + 20, 50]));
    };
    put(0);
    sheet.addConditionalFormattingRule(
      sheet.newConditionalFormattingRule().whenFormulaSatisfied('=$B2>$C2').setBackground('#bbf7d0').setBold(true).setRanges([sheet.getRange('A2:C8').getRange()]).build(),
    );
    stage.say('=$B2>$C2 colours the whole row');
    stage.every(1600, (i) => put(i + 1));
  },
);
