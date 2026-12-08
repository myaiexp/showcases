// Blank cells in red, filled cells in green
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

    const ranges = [area.getRange()];
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenCellNotEmpty().setBackground('#bbf7d0').setRanges(ranges).build());
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenCellEmpty().setBackground('#fecaca').setRanges(ranges).build());
    const put = (shift: number): void => {
      area.setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 4 }, (_, c) => ((r * 5 + c * 3 + shift) % 4 === 0 ? '' : r + c))));
    };
    put(0);
    stage.say('empty red, filled green');
    stage.every(1300, (i) => put(i + 1));
  },
);
