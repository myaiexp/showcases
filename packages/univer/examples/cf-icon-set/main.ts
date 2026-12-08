// A three-arrow icon set driven by two thresholds
import { UniverSheetsConditionalFormattingPreset, CFNumberOperator, CFValueType } from '@univerjs/preset-sheets-conditional-formatting';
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
    sheet.getRange('A1:B1').setValues([['Metric', 'Score']]);
    sheet.setColumnWidths(0, 1, 90);
    sheet.setColumnWidths(1, 1, 90);
    await stage.rendered(univerAPI);

    const names = ['Speed', 'Reach', 'Cost', 'Churn', 'Mood', 'Yield', 'Load'];
    sheet.getRange('A2:A8').setValues(names.map((n) => [n]));
    const put = (shift: number): void => {
      sheet.getRange('B2:B8').setValues(names.map((_, i) => [(i * 29 + shift * 31) % 100]));
    };
    put(0);
    const Icons = univerAPI.Enum.ConditionFormatIconSetTypeEnum;
    const step = (iconId: string, operator: CFNumberOperator, value: number) => ({
      iconType: Icons.threeArrows,
      iconId,
      operator,
      value: { type: CFValueType.num, value },
    });
    sheet.addConditionalFormattingRule(
      sheet
        .newConditionalFormattingRule()
        .setIconSet({ iconConfigs: [step('0', CFNumberOperator.greaterThan, 70), step('1', CFNumberOperator.greaterThan, 40), step('2', CFNumberOperator.lessThanOrEqual, 40)], isShowValue: true })
        .setRanges([sheet.getRange('B2:B8').getRange()])
        .build(),
    );
    stage.say('above 70, above 40, otherwise');
    stage.every(1500, (i) => put(i + 1));
  },
);
