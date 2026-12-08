// Move a rule before another to change which background wins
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
    const area = sheet.getRange('A1:C8');
    sheet.setColumnWidths(0, 3, 70);
    await stage.rendered(univerAPI);

    area.setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 3 }, (_, c) => ((r * 19 + c * 23) % 90) + 10)));
    const all = [area.getRange()];
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenNumberGreaterThan(30).setBackground('#bfdbfe').setRanges(all).build());
    sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenNumberGreaterThan(60).setBackground('#fecaca').setRanges(all).build());
    // The last rule added is the first in the list.
    const swap = (): void => {
      const [top, below] = sheet.getConditionalFormattingRules();
      if (!top || !below) return;
      sheet.moveConditionalFormattingRule(below.cfId, top.cfId, 'before');
      const now = sheet.getConditionalFormattingRules()[0];
      stage.say(now?.cfId === below.cfId ? 'moved the > 30 rule to the top: blue wins' : 'the > 60 rule is on top: red wins');
    };
    stage.say('the > 60 rule is on top: red wins');
    if (stage.preview) stage.every(1800, swap);
    else stage.button('Swap priority', { onClick: swap });
  },
);
