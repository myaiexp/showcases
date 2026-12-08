// Live portfolio: ticking prices feed formulas, number formats, an icon set, data bars and colour rules
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import SheetsCfEnUS from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

const HOLDINGS: [string, number, number][] = [
  // ticker, shares, cost per share
  ['ACME', 120, 41.2],
  ['GLOBX', 40, 188.5],
  ['INITK', 300, 12.75],
  ['UMBRL', 75, 66.0],
  ['WAYNE', 18, 402.1],
  ['STARK', 55, 97.3],
  ['OSCRP', 210, 23.9],
  ['TYREL', 90, 51.4],
];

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

  const sheet = univerAPI.createWorkbook({ name: 'Portfolio' }).getActiveSheet();
  const n = HOLDINGS.length;
  const last = n + 1;
  const total = last + 1;

  sheet.getRange('A1:H1').setValues([['Ticker', 'Shares', 'Cost', 'Price', 'Value', 'P/L', 'P/L %', 'Weight']]);
  sheet.getRange(1, 0, n, 4).setValues(HOLDINGS.map(([t, shares, cost]) => [t, shares, cost, cost]));
  // Every derived column is a formula; only the Price column is ever written.
  sheet.getRange(1, 4, n, 4).setValues(
    HOLDINGS.map((_, i) => {
      const r = i + 2;
      return [`=B${r}*D${r}`, `=E${r}-B${r}*C${r}`, `=F${r}/(B${r}*C${r})`, `=E${r}/SUM(E$2:E$${last})`];
    }),
  );
  sheet.getRange(`A${total}:G${total}`).setValues([
    ['Total', '', '', '', `=SUM(E2:E${last})`, `=SUM(F2:F${last})`, `=F${total}/SUMPRODUCT(B2:B${last},C2:C${last})`],
  ]);

  sheet.getRange(`C2:F${total}`).setNumberFormat('$#,##0.00');
  sheet.getRange(`G2:H${total}`).setNumberFormat('0.0%');
  sheet.getRange('A1:H1').setFontWeight('bold').setBackground('#dbeafe').setFontColor('#1e3a8a');
  const totals = sheet.getRange(`A${total}:H${total}`);
  totals.setFontWeight('bold');
  totals.setBorder(univerAPI.Enum.BorderType.TOP, univerAPI.Enum.BorderStyleTypes.THIN, '#9ca3af');
  sheet.setFrozenRows(1);

  // Dark mode shows cell colours with their lightness inverted, so the pale blue fill above
  // reads as a deep blue header. P/L in green or red, an arrow for P/L %, a bar for each holding's weight.
  const pl = [sheet.getRange(`F2:F${total}`).getRange()];
  sheet.addConditionalFormattingRule(
    sheet.newConditionalFormattingRule().whenNumberGreaterThan(0).setFontColor('#4ade80').setRanges(pl).build(),
  );
  sheet.addConditionalFormattingRule(
    sheet.newConditionalFormattingRule().whenNumberLessThan(0).setFontColor('#f87171').setRanges(pl).build(),
  );
  const { ConditionFormatIconSetTypeEnum: Icons, ConditionFormatNumberOperatorEnum: Op, ConditionFormatValueTypeEnum: V } =
    univerAPI.Enum;
  const arrows = sheet
    .newConditionalFormattingRule()
    .setIconSet({
      iconConfigs: [
        { iconType: Icons.threeArrows, iconId: '0', operator: Op.greaterThan, value: { type: V.num, value: 0.02 } },
        { iconType: Icons.threeArrows, iconId: '1', operator: Op.greaterThan, value: { type: V.num, value: -0.02 } },
        { iconType: Icons.threeArrows, iconId: '2', operator: Op.lessThanOrEqual, value: { type: V.num, value: -0.02 } },
      ],
      isShowValue: true,
    })
    .setRanges([sheet.getRange(`G2:G${last}`).getRange()])
    .build();
  sheet.addConditionalFormattingRule(arrows);
  const bars = sheet
    .newConditionalFormattingRule()
    .setDataBar({
      min: { type: V.num, value: 0 },
      max: { type: V.num, value: 0.4 },
      positiveColor: '#60a5fa',
      nativeColor: '#f87171',
      isShowValue: true,
    })
    .setRanges([sheet.getRange(`H2:H${last}`).getRange()])
    .build();
  sheet.addConditionalFormattingRule(bars);

  if (stage.preview) {
    // A card has room for four columns: ticker, price, P/L % and weight.
    sheet.hideColumns(1, 2).hideColumns(4, 2);
    sheet.setColumnWidth(0, 52).setColumnWidth(3, 60).setColumnWidths(6, 2, 64);
  } else {
    sheet.setColumnWidths(0, 8, 96);
  }

  // A random walk for every price, a few times a second. Only column D changes.
  const prices = HOLDINGS.map(([, , cost]) => cost);
  let ticks = 0;
  stage.every(stage.preview ? 700 : 500, () => {
    for (let i = 0; i < n; i++) prices[i] = Math.max(1, prices[i]! * (1 + (Math.random() - 0.49) * 0.03));
    sheet.getRange(1, 3, n, 1).setValues(prices.map((p) => [Number(p.toFixed(2))]));
    ticks++;
    const value = sheet.getRange(`E${total}`).getDisplayValue();
    const gain = sheet.getRange(`F${total}`).getDisplayValue();
    stage.info(`tick ${ticks}: total value ${value}, P/L ${gain} (read back with getDisplayValue)`);
  });
  stage.say('Only the Price column is written; Value, P/L, P/L % and Weight are formulas the engine recalculates');
});
