// The same search under three match options
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsFindReplacePreset } from '@univerjs/preset-sheets-find-replace';
import SheetsFindEnUS from '@univerjs/preset-sheets-find-replace/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(
  import.meta.url,
  async (stage) => {
    const { univerAPI } = stage.own(
      createUniver({
        locale: LocaleType.EN_US,
        locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsFindEnUS) },
        darkMode: true,
        presets: [
          UniverSheetsCorePreset({
            container: stage.pane(),
            header: !stage.preview,
            footer: stage.preview ? false : undefined,
            disableAutoFocus: true,
          }),
          UniverSheetsFindReplacePreset(),
        ],
      }),
    );

    const sheet = univerAPI.createWorkbook({ name: 'Find' }).getActiveSheet();
    sheet.getRange('A1:B6').setValues([
      ['apple', 'Apple pie'],
      ['Apple', '=CONCAT("app","le")'],
      ['pineapple', 'APPLE'],
      ['plum', 'apple'],
      ['crab apple', 'a'],
      ['APPLE', 'apples'],
    ]);
    sheet.setColumnWidths(0, 2, 130);
    await stage.rendered(univerAPI);

    const paint = (hits: { setFontColor(c: string): unknown }[], all: { setFontColor(c: string): unknown }): void => {
      all.setFontColor('#374151');
      for (const h of hits) h.setFontColor('#dc2626');
    };
    const area = sheet.getRange('A1:B6');
    const run = async (label: string, opts: { matchCase?: boolean; entire?: boolean; formula?: boolean }): Promise<void> => {
      const finder = await univerAPI.createTextFinderAsync('apple');
      if (!finder) return;
      await finder.matchCaseAsync(!!opts.matchCase);
      await finder.matchEntireCellAsync(!!opts.entire);
      await finder.matchFormulaTextAsync(!!opts.formula);
      const hits = finder.findAll();
      paint(hits, area);
      stage.say(`${label}: ${hits.length} match(es)`);
      stage.info(`${label}\nmatches: ${hits.map((h) => h.getA1Notation()).join(', ') || 'none'}`);
    };

    const modes: [string, { matchCase?: boolean; entire?: boolean; formula?: boolean }][] = [
      ['defaults', {}],
      ['matchCase', { matchCase: true }],
      ['matchEntireCell', { entire: true }],
      ['matchFormulaText', { formula: true }],
    ];
    if (stage.preview) {
      stage.every(1700, (i) => void run(...modes[i % 4]!));
    } else {
      void run(...modes[0]!);
      for (const [label, opts] of modes) stage.button(label, { onClick: () => void run(label, opts) });
    }
  },
);
