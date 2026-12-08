// Command log: an Event.CommandExecuted listener records every command id and type that runs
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

  const workbook = univerAPI.createWorkbook({ name: 'Log' });
  const sheet = workbook.getActiveSheet();
  sheet.setColumnWidths(0, 3, 100);
  sheet.getRange('A1:C2').setValues([['a', 'b', 'c'], [1, 2, 3]]);
  const kinds = ['COMMAND', 'OPERATION', 'MUTATION'];
  const log: string[] = [];
  univerAPI.addEvent(univerAPI.Event.CommandExecuted, ({ id, type }) => {
    log.unshift((kinds[type] ?? type) + '  ' + id);
    log.length = Math.min(log.length, 10);
    stage.say(id);
    stage.info(log.join('\n'));
  });
  let n = 0;
  stage.every(1000, () => {
    n++;
    sheet.getRange(1 + (n % 3), n % 3).setValue(n);
  });
}, { hint: 'Click cells, type, or press Ctrl+Z: each action shows the commands it ran.' });
