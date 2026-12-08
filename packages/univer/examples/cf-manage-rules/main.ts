// List, retarget, delete and clear a sheet's conditional formatting rules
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

    area.setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 4 }, (_, c) => (r * 17 + c * 29) % 100)));
    const build = (): void => {
      sheet.clearConditionalFormatRules();
      const all = [area.getRange()];
      sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenNumberLessThan(30).setBackground('#fecaca').setRanges(all).build());
      sheet.addConditionalFormattingRule(sheet.newConditionalFormattingRule().whenNumberGreaterThan(70).setBackground('#bbf7d0').setRanges(all).build());
      list('two rules added');
    };
    const list = (what: string): void => {
      stage.say(what);
      stage.info(sheet.getConditionalFormattingRules().map((r) => `${r.cfId}: ${JSON.stringify(r.ranges)}`).join('\n') || 'no rules');
    };
    const narrow = (): void => {
      const [first] = sheet.getConditionalFormattingRules();
      if (!first) return;
      sheet.setConditionalFormattingRule(first.cfId, { ...first, ranges: [sheet.getRange('A1:B8').getRange()] });
      list('setConditionalFormattingRule: the first rule now covers A1:B8');
    };
    const dropFirst = (): void => {
      const [first] = sheet.getConditionalFormattingRules();
      if (first) sheet.deleteConditionalFormattingRule(first.cfId);
      list('deleteConditionalFormattingRule(cfId)');
    };
    const clear = (): void => {
      sheet.clearConditionalFormatRules();
      list('clearConditionalFormatRules()');
    };

    build();
    if (stage.preview) {
      stage.play(async () => {
        for (;;) {
          await stage.wait(1600);
          narrow();
          await stage.wait(1600);
          dropFirst();
          await stage.wait(1600);
          clear();
          await stage.wait(1400);
          build();
        }
      });
    } else {
      stage.button('Narrow first rule', { onClick: narrow });
      stage.button('Delete first rule', { onClick: dropFirst });
      stage.button('Clear all', { onClick: clear });
      stage.button('Rebuild', { onClick: build });
    }
  },
);
