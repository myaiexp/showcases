// Formula plasma: a grid of SIN formulas reads a clock cell on another sheet; a colour scale paints it
import { CFValueType, UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import SheetsCfEnUS from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';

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

  const COLS = stage.preview ? 28 : 44;
  const ROWS = stage.preview ? 20 : 26;
  const CELL = stage.preview ? 10 : 15;

  const workbook = univerAPI.createWorkbook({ name: 'Plasma' });
  const grid = workbook.getActiveSheet().setName('Plasma');
  // A new sheet is 1000 rows by 20 columns: size it to the grid first.
  grid.setColumnCount(COLS).setRowCount(ROWS);
  // The clock lives on its own sheet; every formula on the grid reads Clock!$A$1.
  const clock = workbook.insertSheet('Clock');
  clock.getRange('A1').setValue(0);
  workbook.setActiveSheet(grid);

  // One formula per cell: three sine waves over the cell's ROW() and COLUMN(), shifted by the clock.
  const t = 'Clock!$A$1';
  const formula = `=SIN(COLUMN()/4+${t})+SIN(ROW()/3-${t}*0.7)+SIN((COLUMN()+ROW())/7+${t}*0.4)`;
  const formulas = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => formula));
  const area = grid.getRange(0, 0, ROWS, COLS);
  area.setValues(formulas);
  // ';;;' shows nothing: the colour is the only output.
  area.setNumberFormat(';;;');

  grid.setColumnWidths(0, COLS, CELL).setRowHeightsForced(0, ROWS, CELL);
  grid.setHiddenGridlines(true);
  // Header sizes are UI state: they apply once the workbook has rendered.
  await stage.rendered(univerAPI);
  grid.setRowHeaderWidth(0).setColumnHeaderHeight(0);

  // Dark mode flips each colour's lightness: the pale blue below is drawn as deep navy.
  const rule = grid
    .newConditionalFormattingRule()
    .setColorScale([
      { index: 0, color: '#c3d0f7', value: { type: CFValueType.num, value: -3 } },
      { index: 1, color: '#7b2cbf', value: { type: CFValueType.num, value: 0 } },
      { index: 2, color: '#ffb703', value: { type: CFValueType.num, value: 3 } },
    ])
    .setRanges([area.getRange()])
    .build();
  grid.addConditionalFormattingRule(rule);

  stage.say(`${ROWS * COLS} SIN formulas read Clock!A1; every tick writes one cell and the engine recalculates the rest`);
  let time = 0;
  stage.every(stage.preview ? 160 : 100, () => {
    time += 0.18;
    clock.getRange('A1').setValue(Number(time.toFixed(2)));
  });
});
