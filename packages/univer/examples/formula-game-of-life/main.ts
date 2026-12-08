// Game of Life in formulas: a hidden sheet's formulas compute each next generation of the visible one
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import SheetsCfEnUS from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import SheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { createUniver, LocaleType, mergeLocales } from '@univerjs/presets';
import { univerExample } from '../../shared/example.ts';
import { a1, seedGlider, seedRandom } from './seed.ts';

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

  const W = stage.preview ? 24 : 48;
  const H = stage.preview ? 17 : 26;
  const CELL = stage.preview ? 11 : 15;

  const workbook = univerAPI.createWorkbook({ name: 'Life' });
  // The board has a one-cell border of zeros, so every inner cell has eight neighbours.
  const life = workbook.getActiveSheet().setName('Life').setColumnCount(W + 2).setRowCount(H + 2);
  const next = workbook.insertSheet('Next').setColumnCount(W + 2).setRowCount(H + 2);
  workbook.setActiveSheet(life);

  // Next!B2 = 1 when its 3×3 block on Life sums to 3, or to 4 with the centre alive.
  const rules: string[][] = [];
  for (let r = 1; r <= H; r++) {
    const row: string[] = [];
    for (let c = 1; c <= W; c++) {
      const block = `Life!${a1(r - 1, c - 1)}:${a1(r + 1, c + 1)}`;
      row.push(`=IF(OR(SUM(${block})=3,AND(SUM(${block})=4,Life!${a1(r, c)}=1)),1,0)`);
    }
    rules.push(row);
  }
  next.getRange(1, 1, H, W).setValues(rules);
  next.hideSheet();

  const board = life.getRange(0, 0, H + 2, W + 2);
  board.setValues(Array.from({ length: H + 2 }, () => Array<number>(W + 2).fill(0)));
  board.setNumberFormat(';;;');
  life.setColumnWidths(0, W + 2, CELL).setRowHeightsForced(0, H + 2, CELL);
  life.setHiddenGridlines(true);
  const alive = life
    .newConditionalFormattingRule()
    .whenNumberEqualTo(1)
    .setBackground('#7ee787')
    .setRanges([board.getRange()])
    .build();
  life.addConditionalFormattingRule(alive);

  const inner = life.getRange(1, 1, H, W);
  const reseed = (): void => {
    inner.setValues(stage.preview ? seedGlider(H, W) : seedRandom(H, W, 0.3));
  };
  reseed();
  stage.button('Reseed', { onClick: reseed });
  stage.button('Gliders', { onClick: () => inner.setValues(seedGlider(H, W)) });

  await stage.rendered(univerAPI);
  life.setRowHeaderWidth(0).setColumnHeaderHeight(0);

  const formula = univerAPI.getFormula();
  let generation = 0;
  stage.play(async () => {
    for (;;) {
      await stage.wait(stage.preview ? 260 : 160);
      // Wait for the engine to finish recalculating Next, then copy it onto Life.
      await formula.onCalculationResultApplied(2000);
      const nextGen = next.getRange(1, 1, H, W).getValues().map((row) => row.map((v) => Number(v ?? 0)));
      inner.setValues(nextGen);
      generation++;
      const population = nextGen.flat().reduce((sum, v) => sum + v, 0);
      stage.say(`Generation ${generation}: ${population} alive. The rules are ${W * H} IF/SUM formulas on a hidden sheet`);
      if (population === 0) reseed();
    }
  });
});
