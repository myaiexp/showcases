// Invoice that fills itself: merged cells, rich text, borders, formats and formulas on one layout
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

const ITEMS: [string, number, number][] = [
  ['Design workshop (day)', 2, 1200],
  ['Prototype build', 1, 3400],
  ['User testing session', 3, 450],
  ['Hosting, 12 months', 1, 360],
  ['Support hours', 8, 95],
];
const FIRST = 9; // the first line-item row (1-based)
const LAST = FIRST + ITEMS.length - 1;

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

  const workbook = univerAPI.createWorkbook({ name: 'Invoice' });
  // Month names in number formats follow the numfmt locale, which is not English by default.
  workbook.setNumfmtLocal('en');
  const sheet = workbook.getActiveSheet();
  const { BorderType, BorderStyleTypes } = univerAPI.Enum;
  sheet.setHiddenGridlines(true);
  sheet.setColumnWidth(0, stage.preview ? 150 : 230).setColumnWidths(1, 3, stage.preview ? 62 : 90);

  // A title in a merged cell, as rich text: two runs with their own size and colour.
  const title = univerAPI
    .newRichText()
    .insertText('INVOICE  #2026-118')
    .setStyle(0, 7, { fs: 20, bl: 1, cl: { rgb: '#3730a3' } })
    .setStyle(9, 18, { fs: 12, cl: { rgb: '#6b7280' } });
  sheet.getRange('A1:D1').merge().setRichTextValueForCell(title);
  sheet.setRowHeight(0, 40);

  sheet.getRange('A3:B5').setValues([
    ['Billed to', 'Issued'],
    ['Northwind Studio', '=DATE(2026,12,8)'],
    ['12 Harbour Road, Turku', 'Due'],
  ]);
  sheet.getRange('B6').setValue('=B4+14');
  sheet.getRange('A3:B3').setFontColor('#6b7280');
  sheet.getRange('B5').setFontColor('#6b7280');
  sheet.getRange('B4').setNumberFormat('d mmm yyyy');
  sheet.getRange('B6').setNumberFormat('d mmm yyyy').setFontWeight('bold');

  sheet.getRange(`A${FIRST - 1}:D${FIRST - 1}`).setValues([['Item', 'Qty', 'Price', 'Amount']]);
  const head = sheet.getRange(`A${FIRST - 1}:D${FIRST - 1}`);
  head.setFontWeight('bold').setBackground('#e0e7ff');
  head.setBorder(BorderType.BOTTOM, BorderStyleTypes.MEDIUM, '#3730a3');

  // The totals block reads the whole item area, filled or not.
  const t = LAST + 2;
  sheet.getRange(`C${t}:D${t + 2}`).setValues([
    ['Subtotal', `=SUM(D${FIRST}:D${LAST})`],
    ['VAT 25.5%', `=ROUND(D${t}*0.255,2)`],
    ['Total', `=D${t}+D${t + 1}`],
  ]);
  sheet.getRange(`C${t}:C${t + 2}`).setHorizontalAlignment('normal');
  sheet.getRange(`C${t + 2}:D${t + 2}`).setFontWeight('bold').setFontSize(13);
  sheet.getRange(`C${t + 2}:D${t + 2}`).setBorder(BorderType.TOP, BorderStyleTypes.DOUBLE, '#3730a3');
  sheet.getRange(`C${FIRST}:D${t + 2}`).setNumberFormat('€#,##0.00');

  // Line items arrive one by one; each row's Amount is a formula, so the totals follow.
  const addItem = (i: number): void => {
    const r = FIRST + i;
    const [name, qty, price] = ITEMS[i]!;
    sheet.getRange(`A${r}:D${r}`).setValues([[name, qty, price, `=B${r}*C${r}`]]);
    sheet.getRange(`A${r}:D${r}`).setBorder(BorderType.BOTTOM, BorderStyleTypes.HAIR, '#9ca3af');
  };
  const clearItems = (): void => {
    // clearContent keeps the formats and borders, so the next round looks the same.
    sheet.getRange(`A${FIRST}:D${LAST}`).clearContent();
  };

  stage.play(async () => {
    for (;;) {
      for (let i = 0; i < ITEMS.length; i++) {
        addItem(i);
        await univerAPI.getFormula().onCalculationResultApplied(2000);
        stage.say(`Line ${i + 1} of ${ITEMS.length} added; Amount, Subtotal, VAT and Total are formulas`);
        stage.info(`Total now ${sheet.getRange(`D${t + 2}`).getDisplayValue()}`);
        await stage.wait(stage.preview ? 900 : 1200);
      }
      await stage.wait(2500);
      clearItems();
      await stage.wait(600);
    }
  });
}, { height: 600 });
