// Workbook from a snapshot: an IWorkbookData with two sheets, a styles table and cell data, handed to createWorkbook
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

  const data: IWorkbookData = {
    id: 'snapshot-demo',
    name: 'Snapshot demo',
    appVersion: '1.6.3',
    locale: LocaleType.EN_US,
    // Styles are stored once and referenced by id from cell.s.
    styles: {
      head: { bl: 1, cl: { rgb: '#ffffff' }, bg: { rgb: '#2f5597' } },
      money: { n: { pattern: '#,##0.00' } },
    },
    sheetOrder: ['orders', 'notes'],
    sheets: {
      orders: {
        id: 'orders',
        name: 'Orders',
        rowCount: 20,
        columnCount: 6,
        columnData: { 0: { w: 110 }, 1: { w: 70 }, 2: { w: 90 } },
        cellData: {
          0: { 0: { v: 'Item', s: 'head' }, 1: { v: 'Qty', s: 'head' }, 2: { v: 'Price', s: 'head' } },
          1: { 0: { v: 'Notebook' }, 1: { v: 3 }, 2: { v: 4.5, s: 'money' } },
          2: { 0: { v: 'Pencil' }, 1: { v: 12 }, 2: { v: 0.4, s: 'money' } },
          3: { 0: { v: 'Total' }, 2: { f: '=SUMPRODUCT(B2:B3,C2:C3)', s: 'money' } },
        },
      },
      notes: {
        id: 'notes',
        name: 'Notes',
        tabColor: '#e06666',
        rowCount: 20,
        columnCount: 6,
        columnData: { 0: { w: 220 } },
        cellData: {
          0: { 0: { v: 'A second sheet in sheetOrder', s: 'head' } },
          1: { 0: { v: 'Sheets are keyed by id' } },
          2: { 0: { v: 'Styles live in one table' } },
        },
      },
    },
  };

  const workbook = univerAPI.createWorkbook(data);
  stage.say('One IWorkbookData, two sheets: ' + workbook.getSheets().map((s) => s.getSheetName()).join(' + '));
  let k = 0;
  stage.every(1800, () => {
    k++;
    workbook.setActiveSheet(workbook.getSheets()[k % 2]!);
  });
  const snap = workbook.save();
  stage.info(
    'save() returns the snapshot again\nid: ' + snap.id + '\nsheetOrder: ' + snap.sheetOrder.join(', ') +
      '\nstyles: ' + Object.keys(snap.styles ?? {}).join(', ') +
      '\norders!C4: ' + JSON.stringify(snap.sheets.orders?.cellData?.[3]?.[2]),
  );
});
