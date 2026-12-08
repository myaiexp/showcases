// Data bars with separate colours for positive and negative values
import { UniverSheetsConditionalFormattingPreset, CFValueType } from '@univerjs/preset-sheets-conditional-formatting';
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
    sheet.getRange('A1:B1').setValues([['Item', 'Change']]);
    sheet.setColumnWidths(0, 1, 70);
    sheet.setColumnWidths(1, 1, 170);
    await stage.rendered(univerAPI);

    const items = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Eps', 'Zeta', 'Eta'];
    sheet.getRange('A2:A8').setValues(items.map((x) => [x]));
    const put = (t: number): void => {
      sheet.getRange('B2:B8').setValues(items.map((_, i) => [Math.round(80 * Math.sin(t + i * 0.9))]));
    };
    put(0);
    sheet.addConditionalFormattingRule(
      sheet
        .newConditionalFormattingRule()
        .setDataBar({
          min: { type: CFValueType.num, value: -100 },
          max: { type: CFValueType.num, value: 100 },
          positiveColor: '#22c55e',
          nativeColor: '#ef4444',
          isGradient: false,
          isShowValue: true,
        })
        .setRanges([sheet.getRange('B2:B8').getRange()])
        .build(),
    );
    stage.say('bars from -100 to 100, green up, red down');
    let t = 0;
    stage.every(300, () => put((t += 0.2)));
  },
);
