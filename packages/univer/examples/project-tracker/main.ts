// Project tracker: status dropdowns, done checkboxes, progress bars and an overdue rule on one task list
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import SheetsCfEnUS from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsDataValidationPreset } from '@univerjs/preset-sheets-data-validation';
import SheetsDvEnUS from '@univerjs/preset-sheets-data-validation/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

const STATUSES = ['Todo', 'Doing', 'Review', 'Done'];
// task, owner, status, due day in December 2026, progress
const TASKS: [string, string, string, number, number][] = [
  ['Write the brief', 'Ana', 'Done', 2, 1],
  ['Pick the stack', 'Bo', 'Review', 4, 0.8],
  ['Sketch screens', 'Cy', 'Doing', 6, 0.45],
  ['Build the API', 'Bo', 'Doing', 11, 0.3],
  ['Seed test data', 'Dee', 'Todo', 7, 0],
  ['Write the docs', 'Ana', 'Todo', 15, 0],
  ['Launch', 'Cy', 'Todo', 18, 0],
];
/** "Today" for the overdue rule, fixed so the example reads the same every day. */
const TODAY = 'DATE(2026,12,8)';

export default univerExample(import.meta.url, async (stage) => {
  const { univerAPI } = stage.own(
    createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(SheetsCoreEnUS, SheetsDvEnUS, SheetsCfEnUS) },
      darkMode: true,
      presets: [
        UniverSheetsCorePreset({
          container: stage.pane(),
          header: !stage.preview,
          footer: stage.preview ? false : undefined,
          disableAutoFocus: true,
        }),
        UniverSheetsDataValidationPreset(),
        UniverSheetsConditionalFormattingPreset(),
      ],
    }),
  );

  const workbook = univerAPI.createWorkbook({ name: 'Tracker' });
  // Month names in number formats follow the numfmt locale, which is not English by default.
  workbook.setNumfmtLocal('en');
  const sheet = workbook.getActiveSheet();
  const n = TASKS.length;
  const last = n + 1;
  sheet.getRange('A1:F1').setValues([['Task', 'Owner', 'Status', 'Due', 'Done', 'Progress']]);
  sheet.getRange(1, 0, n, 6).setValues(
    TASKS.map(([task, owner, status, day, progress]) => [task, owner, status, `=DATE(2026,12,${day})`, status === 'Done', progress]),
  );
  sheet.getRange('A1:F1').setFontWeight('bold').setBackground('#e0e7ff').setFontColor('#1e1b4b');
  sheet.getRange(`D2:D${last}`).setNumberFormat('mmm d');
  sheet.getRange(`F2:F${last}`).setNumberFormat('0%');
  sheet.setFrozenRows(1);

  // Data validation: Status is a dropdown of four values, Done is a checkbox, Progress is 0..1.
  const status = univerAPI.newDataValidation().requireValueInList(STATUSES).build();
  sheet.getRange(`C2:C${last}`).setDataValidation(status);
  sheet.getRange(`E2:E${last}`).setDataValidation(univerAPI.newDataValidation().requireCheckbox().build());
  const progressRule = univerAPI
    .newDataValidation()
    .requireNumberBetween(0, 1)
    .setOptions({ showErrorMessage: true, error: 'Progress is a fraction from 0 to 1' })
    .build();
  sheet.getRange(`F2:F${last}`).setDataValidation(progressRule);

  // Conditional formatting: progress bars, and a row rule for work past its due date.
  const { ConditionFormatValueTypeEnum: V } = univerAPI.Enum;
  const bars = sheet
    .newConditionalFormattingRule()
    .setDataBar({ min: { type: V.num, value: 0 }, max: { type: V.num, value: 1 }, positiveColor: '#86efac', nativeColor: '#fca5a5' })
    .setRanges([sheet.getRange(`F2:F${last}`).getRange()])
    .build();
  sheet.addConditionalFormattingRule(bars);
  const overdue = sheet
    .newConditionalFormattingRule()
    .whenFormulaSatisfied(`=AND($C2<>"Done",$D2<${TODAY})`)
    .setBackground('#fecaca')
    .setRanges([sheet.getRange(`A2:D${last}`).getRange()])
    .build();
  sheet.addConditionalFormattingRule(overdue);
  const done = sheet
    .newConditionalFormattingRule()
    .whenTextEqualTo('Done')
    .setFontColor('#15803d')
    .setBold(true)
    .setRanges([sheet.getRange(`C2:C${last}`).getRange()])
    .build();
  sheet.addConditionalFormattingRule(done);

  if (stage.preview) {
    sheet.hideColumns(1, 1);
    sheet.setColumnWidth(0, 96).setColumnWidths(2, 1, 58).setColumnWidths(3, 1, 44).setColumnWidths(4, 2, 40);
  } else {
    sheet.setColumnWidth(0, 160).setColumnWidths(1, 5, 90);
  }
  stage.say('Status is a dropdown, Done a checkbox, Progress a data bar; red rows are open work past Dec 8');

  // The script moves one task a step along each tick: more progress, the next status, the box ticked.
  const progress = TASKS.map((t) => t[4]);
  stage.every(stage.preview ? 900 : 1500, (i) => {
    const row = i % n;
    const step = progress[row]! >= 1 ? -1 : Math.min(1, progress[row]! + 0.35);
    progress[row] = step < 0 ? 0 : step;
    const next = progress[row] === 0 ? 'Todo' : progress[row]! >= 1 ? 'Done' : progress[row]! > 0.7 ? 'Review' : 'Doing';
    sheet.getRange(row + 1, 2).setValue(next);
    sheet.getRange(row + 1, 4, 1, 2).setValues([[next === 'Done', progress[row]!]]);
    stage.info(`row ${row + 2}: ${next}, ${Math.round(progress[row]! * 100)}%`);
  });
});
