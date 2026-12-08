// Move a rule to another range, change its criteria, then delete it
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsDataValidationPreset } from '@univerjs/preset-sheets-data-validation';
import SheetsDvEnUS from '@univerjs/preset-sheets-data-validation/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsDvEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsDataValidationPreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Validation' }).getActiveSheet();
    sheet.getRange('A1:B1').setValues([['A: rule', 'B: later']]);
    sheet.getRange('A2:B5').setValues([[20, 20], [3, 3], [15, 15], [7, 7]]);
    sheet.setColumnWidths(0, 2, 90);
    await stage.rendered(univerAPI);

    const left = sheet.getRange('A2:A5');
    const right = sheet.getRange('B2:B5');
    const { DataValidationType: Type, DataValidationOperator: Op } = univerAPI.Enum;
    const build = (): void => {
      left.setDataValidation(univerAPI.newDataValidation().requireNumberEqualTo(20).build());
      stage.say('rule on A2:A5: equal to 20');
    };
    const move = (): void => {
      left.getDataValidation()?.setRanges([right]);
      stage.say('setRanges([B2:B5]): the rule moves to column B');
    };
    const retarget = (): void => {
      const rule = right.getDataValidation();
      rule?.setCriteria(Type.DECIMAL, [Op.BETWEEN, '1', '10']);
      rule?.setOptions({ showErrorMessage: true, error: 'Please enter 1 to 10' });
      stage.say('setCriteria(DECIMAL, [BETWEEN, 1, 10])');
    };
    const drop = (): void => {
      right.getDataValidation()?.delete();
      stage.say('delete(): no rule left');
    };

    build();
    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await stage.wait(1800);
          move();
          await stage.wait(1800);
          retarget();
          await stage.wait(1800);
          drop();
          await stage.wait(1500);
          build();
        }
      });
    } else {
      stage.button('Move to B', { onClick: move });
      stage.button('Between 1 and 10', { onClick: retarget });
      stage.button('Delete', { onClick: drop });
      stage.button('Rebuild', { onClick: build });
    }
  },
);
