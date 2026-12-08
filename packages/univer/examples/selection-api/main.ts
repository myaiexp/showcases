// Selection API: activate, setActiveSelection, getSelection, getCurrentCell and updatePrimaryCell steer the cursor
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

  const workbook = univerAPI.createWorkbook({ name: 'Selection' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 6, 56);
  sheet.getRange('A1:F8').setValues(Array.from({ length: 8 }, (_, r) => Array.from({ length: 6 }, (_, c) => String.fromCharCode(65 + c) + (r + 1))));
  await stage.rendered(univerAPI);
  function report(): void {
    const selection = sheet.getSelection();
    const active = selection?.getActiveRange();
    const cell = selection?.getCurrentCell();
    if (!active || !cell) return;
    stage.info('getActiveRange(): ' + active.getA1Notation() + '\ngetCurrentCell(): ' + sheet.getRange(cell.actualRow, cell.actualColumn).getA1Notation());
  }
  const steps: [string, () => void][] = [
    ["getRange('B2:D5').activate()", () => { sheet.getRange('B2:D5').activate(); }],
    ["updatePrimaryCell(C4)", () => { sheet.getSelection()?.updatePrimaryCell(sheet.getRange('C4')); }],
    ["setActiveSelection(getRange('E1:F3'))", () => { sheet.setActiveSelection(sheet.getRange('E1:F3')); }],
    ["getRange('A6').activate()", () => { sheet.getRange('A6').activate(); }],
  ];
  stage.every(1300, (i) => {
    const [text, op] = steps[i % steps.length]!;
    op(); stage.say(text); report();
  });
  stage.button('Hide selection', { onClick: () => workbook.transparentSelection() });
  stage.button('Show selection', { onClick: () => workbook.showSelection() });
});
