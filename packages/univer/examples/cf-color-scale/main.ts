// A three-stop colour scale over a drifting grid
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
    const area = sheet.getRange('A1:H9');
    sheet.setColumnWidths(0, 8, 34);
    await stage.rendered(univerAPI);

    const data = (t: number): number[][] => Array.from({ length: 9 }, (_, r) => Array.from({ length: 8 }, (_, c) => Math.round(50 + 50 * Math.sin(r / 2 + c / 3 + t))));
    area.setValues(data(0));
    sheet.addConditionalFormattingRule(
      sheet
        .newConditionalFormattingRule()
        .setColorScale([
          { index: 0, color: '#3b82f6', value: { type: CFValueType.num, value: 0 } },
          { index: 1, color: '#ffffff', value: { type: CFValueType.num, value: 50 } },
          { index: 2, color: '#ef4444', value: { type: CFValueType.num, value: 100 } },
        ])
        .setRanges([area.getRange()])
        .build(),
    );
    stage.say('blue at 0, white at 50, red at 100');
    let t = 0;
    stage.every(250, () => area.setValues(data((t += 0.25))));
  },
);
