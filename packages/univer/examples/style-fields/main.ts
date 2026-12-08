// Style fields: every IStyleData key (ff, fs, it, bl, ul, st, bg, cl, bd, ht, vt, tr, tb, n) as an inline style object
import type { IWorkbookData } from '@univerjs/presets';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

export default univerExample(import.meta.url, async (stage) => {
  const { univerAPI } = stage.own(
    createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS) },
      darkMode: true,
      presets: [
        UniverSheetsCorePreset({
          container: stage.pane(),
          header: !stage.preview,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
      ],
    }),
  );

  const edge = { s: 1, cl: { rgb: '#ffd166' } };
  const cells: [string, object][] = [
    ['ff', { v: 'Courier New', s: { ff: 'Courier New' } }],
    ['fs', { v: 'Size 18', s: { fs: 18 } }],
    ['it', { v: 'Italic', s: { it: 1 } }],
    ['bl', { v: 'Bold', s: { bl: 1 } }],
    ['ul', { v: 'Underline', s: { ul: { s: 1, c: 0, cl: { rgb: '#ff6b6b' } } } }],
    ['st', { v: 'Strike', s: { st: { s: 1 } } }],
    ['bg', { v: 'Background', s: { bg: { rgb: '#2f5597' }, cl: { rgb: '#ffffff' } } }],
    ['cl', { v: 'Font colour', s: { cl: { rgb: '#06d6a0' } } }],
    ['bd', { v: 'Border', s: { bd: { t: edge, b: edge, l: edge, r: edge } } }],
    ['ht / vt', { v: 'Right', s: { ht: 3, vt: 3 } }],
    ['tb', { v: 'A long text that wraps inside the cell', s: { tb: 3 } }],
    ['tr', { v: 'Rotated', s: { tr: { a: 45, v: 0 } } }],
    ['n', { v: 1234.5, s: { n: { pattern: '#,##0.00 "EUR"' } } }],
  ];
  const cellData: Record<number, Record<number, object>> = {};
  cells.forEach(([key, cell], i) => {
    cellData[i % 7] ??= {};
    cellData[i % 7]![i < 7 ? 0 : 2] = { v: key, s: { cl: { rgb: '#9aa0a6' }, ff: 'Courier New' } };
    cellData[i % 7]![i < 7 ? 1 : 3] = cell;
  });
  const data: Partial<IWorkbookData> = {
    id: 'styles', name: 'Styles', sheetOrder: ['s'],
    sheets: {
      s: {
        id: 's', name: 'Styles', rowCount: 12, columnCount: 6, defaultRowHeight: 28,
        columnData: { 0: { w: 56 }, 1: { w: 130 }, 2: { w: 56 }, 3: { w: 130 } },
        rowData: { 3: { h: 46 }, 5: { h: 50 } },
        cellData,
      },
    },
  };
  const workbook = univerAPI.createWorkbook(data as IWorkbookData);
  const sheet = workbook.getActiveSheet();
  stage.say('Each style key lives in cell.s; ' + cells.length + ' keys shown');

  // The font colour (D1) cycles through a palette; the rotated cell (D5) sweeps its angle.
  const palette = ['#06d6a0', '#ffd166', '#ef476f', '#118ab2', '#c77dff'];
  stage.every(700, (i) => {
    sheet.getRange('D1').setFontColor(palette[i % palette.length]!);
    sheet.getRange('D5').setTextRotation(((i * 15) % 90));
  });
});
