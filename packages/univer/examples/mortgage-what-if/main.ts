// Mortgage what-if: three inputs drive PMT and a 360-row amortization chain of formulas
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import SheetsCfEnUS from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

const MONTHS = 360;

export default univerExample(import.meta.url, async (stage) => {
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

  const sheet = univerAPI.createWorkbook({ name: 'Mortgage' }).getActiveSheet();
  // Inputs in B1:B3, results in B4:B6.
  sheet.getRange('A1:B6').setValues([
    ['Loan', 300000],
    ['Rate', 0.045],
    ['Years', 30],
    ['Monthly', '=PMT(B2/12,B3*12,-B1)'],
    ['Interest', `=SUM(C10:C${9 + MONTHS})`],
    ['Total paid', '=B1+B5'],
  ]);
  sheet.getRange('A1:A6').setFontWeight('bold');
  sheet.getRange('B1:B3').setBackground('#fef9c3');
  sheet.getRange('B1').setNumberFormat('$#,##0');
  sheet.getRange('B2').setNumberFormat('0.00%');
  sheet.getRange('B4:B6').setNumberFormat('$#,##0.00').setFontWeight('bold');

  // The schedule in B:E: each month's interest is last month's balance times the monthly rate.
  sheet.getRange('B9:E9').setValues([['Month', 'Interest', 'Principal', 'Balance']]);
  sheet.getRange('B9:E9').setFontWeight('bold').setBackground('#e0e7ff');
  const rows: (string | number)[][] = [];
  for (let m = 1; m <= MONTHS; m++) {
    const r = 9 + m;
    const prev = m === 1 ? '$B$1' : `E${r - 1}`;
    // Months past the term show blank: IF over B3, so changing Years re-shapes the table.
    const live = `B${r}<=$B$3*12`;
    rows.push([
      m,
      `=IF(${live},${prev}*$B$2/12,"")`,
      `=IF(${live},$B$4-C${r},"")`,
      `=IF(${live},${prev}-D${r},"")`,
    ]);
  }
  sheet.getRange(9, 1, MONTHS, 4).setValues(rows);
  sheet.getRange(`C10:E${9 + MONTHS}`).setNumberFormat('$#,##0');

  const { ConditionFormatValueTypeEnum: V } = univerAPI.Enum;
  sheet.addConditionalFormattingRule(
    sheet
      .newConditionalFormattingRule()
      .setDataBar({ min: { type: V.num, value: 0 }, max: { type: V.max }, positiveColor: '#93c5fd', nativeColor: '#fca5a5' })
      .setRanges([sheet.getRange(`E10:E${9 + MONTHS}`).getRange()])
      .build(),
  );
  sheet.addConditionalFormattingRule(
    sheet
      .newConditionalFormattingRule()
      .setColorScale([
        { index: 0, color: '#dcfce7', value: { type: V.min } },
        { index: 1, color: '#fecaca', value: { type: V.max } },
      ])
      .setRanges([sheet.getRange(`C10:C${9 + MONTHS}`).getRange()])
      .build(),
  );
  sheet.setColumnWidth(0, 78).setColumnWidths(1, 1, stage.preview ? 70 : 90).setColumnWidths(2, 3, 84);
  // Frozen inputs stay in view while the schedule scrolls (a card has no room for both).
  if (!stage.preview) sheet.setFrozenRows(9);

  const read = (): string =>
    `monthly ${sheet.getRange('B4').getDisplayValue()}, interest over the term ${sheet.getRange('B5').getDisplayValue()}`;
  stage.slider('Loan', {
    min: 50000, max: 800000, step: 10000, value: 300000,
    onInput: (v) => sheet.getRange('B1').setValue(v),
  });
  stage.slider('Rate %', {
    min: 1, max: 9, step: 0.05, value: 4.5,
    onInput: (v) => sheet.getRange('B2').setValue(v / 100),
  });
  stage.slider('Years', {
    min: 5, max: 30, step: 1, value: 30,
    onInput: (v) => sheet.getRange('B3').setValue(v),
  });
  stage.every(500, () => stage.info(read()));
  stage.say(`Three shaded inputs; PMT gives the payment and ${MONTHS * 3} chained formulas the schedule`);

  if (stage.preview) {
    // Cards sweep the rate from 2% to 8% and back; every formula below follows.
    let t = 0;
    stage.every(700, () => {
      t++;
      const rate = 0.05 + 0.03 * Math.sin(t / 3);
      sheet.getRange('B2').setValue(Number(rate.toFixed(4)));
    });
  }
}, { height: 640 });
