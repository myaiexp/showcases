// Run a command by id: executeCommand("sheet.command.set-range-values", params) writes a cell through the command system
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

  const workbook = univerAPI.createWorkbook({ name: 'Commands' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 110);
  const unitId = workbook.getId();
  const subUnitId = sheet.getSheetId();
  let n = 0;

  async function write(row: number, text: string, bg: string): Promise<void> {
    await univerAPI.executeCommand('sheet.command.set-range-values', {
      unitId,
      subUnitId,
      range: { startRow: row, endRow: row, startColumn: 0, endColumn: 0 },
      value: { v: text, s: { bg: { rgb: bg } } },
    });
  }
  async function step(): Promise<void> {
    n++;
    await write(n % 8, 'command #' + n, n % 2 ? '#fff2cc' : '#d9ead3');
    stage.say('executeCommand wrote A' + ((n % 8) + 1) + ' (command #' + n + ')');
  }
  await step();
  stage.every(900, () => void step());
  stage.button('Run command', { onClick: () => void step() });
  stage.button('Undo', { onClick: () => void univerAPI.undo() });
  stage.info("univerAPI.executeCommand('sheet.command.set-range-values', { unitId, subUnitId, range, value })");
});
