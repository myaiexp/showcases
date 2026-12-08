// Cell data shapes: one cell for each ICellData property (v, f, s, t, p, custom), read back with getCellData
import { CellValueType } from '@univerjs/presets';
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

  const rows: [string, object][] = [
    ['v: text', { v: 'Hello' }],
    ['v: number', { v: 42.5 }],
    ['v: boolean', { v: true }],
    ['f: formula', { f: '=B3*2', v: 85 }],
    ['s: style object', { v: 'Styled', s: { bl: 1, it: 1, cl: { rgb: '#ffd166' } } }],
    ['t: forced string', { v: '007', t: CellValueType.STRING }],
    ['p: rich text', { p: { id: 'cell-p', documentStyle: {}, body: { dataStream: 'Mixed run\r\n', textRuns: [{ st: 0, ed: 5, ts: { bl: 1, cl: { rgb: '#e06666' } } }] } } }],
    ['custom', { v: 'tagged', custom: { owner: 'demo' } }],
  ];
  const cellData: Record<number, Record<number, object>> = {};
  rows.forEach(([label, cell], i) => {
    cellData[i + 1] = { 0: { v: label, s: { cl: { rgb: '#9aa0a6' } } }, 1: cell };
  });
  cellData[0] = { 0: { v: 'ICellData', s: { bl: 1 } }, 1: { v: 'Cell', s: { bl: 1 } } };
  const data: Partial<IWorkbookData> = {
    id: 'cells', name: 'Cells', sheetOrder: ['s'],
    sheets: { s: { id: 's', name: 'Cells', rowCount: 20, columnCount: 4, columnData: { 0: { w: 130 }, 1: { w: 140 } }, cellData } },
  };
  const workbook = univerAPI.createWorkbook(data as IWorkbookData);
  const sheet = workbook.getActiveSheet();
  await stage.rendered(univerAPI);

  function read(row: number): void {
    const cell = sheet.getRange(row, 1).getCellData();
    stage.info('getCellData() of B' + (row + 1) + '\n' + JSON.stringify(cell, null, 1));
  }
  univerAPI.addEvent(univerAPI.Event.SelectionChanged, ({ selections }) => {
    const first = selections[0];
    if (first) read(first.startRow);
  });
  let n = 0;
  stage.every(1100, () => {
    n++;
    const r = (n % rows.length) + 1;
    sheet.getRange(r, 1).activate();
    stage.say(rows[r - 1]![0]);
  });
  stage.say('Each row is one ICellData shape');
}, { height: 480 });
