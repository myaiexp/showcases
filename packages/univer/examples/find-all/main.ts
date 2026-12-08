// createTextFinderAsync + findAll, painting every match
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
    const grid = sheet.getRange('A1:D8');
    grid.setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 4 }, (_, c) => ((r * 4 + c * 3) % 9) + 1)));
    sheet.setColumnWidths(0, 4, 58);
    await stage.rendered(univerAPI);

    const search = async (text: string): Promise<void> => {
      grid.setFontColor('#374151').setFontWeight('normal');
      const finder = await univerAPI.createTextFinderAsync(text);
      if (!finder) return;
      const hits = finder.findAll();
      for (const cell of hits) cell.setFontColor('#dc2626').setFontWeight('bold');
      stage.say(`"${text}": ${hits.length} match(es) -> ${hits.map((h) => h.getA1Notation()).join(' ')}`.slice(0, 80));
    };

    if (stage.preview) {
      stage.every(1800, (i) => void search(String((i % 9) + 1)));
    } else {
      void search('5');
      stage.text('Find', { value: '5', on: 'input', size: 8, onChange: (v) => void search(v) });
    }
  },
);
